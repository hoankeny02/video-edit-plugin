---
name: transition-hidden-cut
Mô tả: Ba kiểu chuyển cảnh giấu điểm cắt — cắt vô hình bằng vật che tiền cảnh, mở màn đối đầu, rò sáng ấm; cắt cứng được giấu trong 1-3 khung của vật che/va chạm/đỉnh sáng, người xem không thấy kéo cắt
Dùng cho: Chỗ nối hai cảnh cần "đổi cảnh không dấu vết" hoặc "mở màn có nghi thức" (thẻ kỹ thuật, chọn cùng tầng với ba kiểu shot-transitions)
Thời lượng: n/a (thẻ kỹ thuật; số khung mỗi kiểu chiếm xem bảng thông số, trích từ ngân sách của cảnh liền kề)
Năng lượng: n/a (thẻ kỹ thuật, không chiếm vị trí năng lượng)
---

## Ý đồ
Cùng họ với kiểu A flash-cut của shot-transitions: flash-cut dùng một lớp trắng loé che cắt cứng,
ba kiểu này đổi sang ba "vật đánh lạc hướng" — thẻ tiền cảnh quét qua (A), khung va chạm của đối đầu (B),
rò sáng leo lên đỉnh (C). Nguyên lý chung là đánh lạc hướng của ảo thuật: mắt người xem bị động tác lớn/ánh sáng mạnh
hút đi trong 1-3 khung đó thì hoàn tất cắt cứng, hoàn hồn thì cảnh đã đổi, suốt quá trình "không thấy kéo cắt".
flash-cut là kiểu mộc nhất; muốn cảm giác hướng chọn A, muốn nghi thức chọn B, muốn hơi ấm chọn C.

## Chọn ba kiểu
| Kiểu | Cách làm | Đường nối dùng cho |
|----|------|----------|
| A invisible-cut cắt vô hình bằng vật che tiền cảnh | Một vật tiền cảnh mất nét lướt sát máy quay (vượt khung, viền mềm = mất nét + motion blur) quét ngang, trong khung bị che kín toàn màn hình nền A→B cắt cứng, tiền cảnh quét ra thì người xem tưởng vẫn là cùng một cảnh | Trang→trang muốn đổi cảnh hoàn toàn không dấu vết; kiểu chủ lực của "một take" giả |
| B versus-slam mở màn đối đầu | Hai nửa màn hình trái phải (hai poster đối chiếu) mép vát chéo từ ngoài khung tăng tốc lao vào nhau, khung va chạm trắng loé+rung màn+đóng dấu VS, điểm cắt chính là va chạm | Mở màn hoặc đầu chương có ngữ nghĩa đối chiếu/đối đầu (phương án cũ mới, hai sản phẩm, before/after) |
| C light-leak-burn rò sáng ấm | Rò sáng ấm ba tầng nhiệt độ màu quét chéo theo đường chéo, khung đỉnh sáng nuốt hơn bảy phần mười hình cũ thì cắt cứng sang hình mới, khi ánh sáng tan thì hình mới đã vào vị trí | Chuyển chương muốn tông ấm/chất phim; mềm hơn trắng loé, có hướng, có nhiệt độ |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A vật che | Vật tiền cảnh mất nét nâu đậm vẽ thuần gradient: lõi đặc 2600px + hai bên viền mềm 340px (tổng rộng 3280), mép trước một đường viền sáng đất nung; phải→trái 14f (32–46f), bezier(0.3,0,0.7,1); điểm cắt = khung mà lõi đặc phủ kín 0..1920 (trong demo là f39, mỗi bên một khung do viền mềm che) | Gradient viền mềm tự nó là mất nét+motion blur, không cần CameraMotionBlur (lấy mẫu 12 lần quá đắt); lớp phủ sáng tối trên vật che phải dùng mask giới hạn trong vùng đặc, nếu không sẽ vẽ ra mép cứng trên viền mềm trong suốt |
| A vật cản sáng gần | Bóng đổ mềm 640px phía trước vật che (0→0.38→0.5) quét qua trang theo | Bán cảm giác khoảng cách "lướt sát máy quay" |
| A một take | Suốt quá trình nội dung trượt ngang chậm +40→−40px (smooth) xuyên điểm cắt; trước cắt A bị kéo trái 28px (ease-in), sau cắt B từ phải 28px ổn lại 14f (ease-out); dàn trang B dịch phải 40px bù điểm cuối trượt ngang | Bán ảo giác "cùng một cảnh bị gió lùa một cái", là một nửa công lao của cảm giác không dấu vết; trượt ngang ăn lề an toàn, điểm cuối phải chừa trước |
| A nhân quả | 24f bấm Render (scale 0.96 + làm tối + vòng xoay Rendering…) → quét qua → B «That's a wrap.» vé render hoàn tất + con dấu lò xo hạ xuống, dấu tick vẽ ra | Trước vật che cho một động tác, sau cắt cho kết quả, người xem đọc thành "nháy mắt đã xong" |
| B hình học khe chéo | clip-path polygon cạnh chéo khoảng 78° (đỉnh khe x=1075→đáy khe x=845); hai nửa màn hình từ ±1240px ease-in(cubic) 10f lao vào vị trí (18–28f), motion blur ngang theo tốc độ (chặn ở 36px) | ease-in tăng tốc mới có cảm giác "đập"; khe dọc đọc thành chia màn hình PPT |
| B bộ ba va chạm | Khung va chạm (28f) phát cùng lúc: trắng giấy loé 0.85→0 trong 3f + shake toàn máy 16px·e^(−t/1.7) khoảng 5f tắt hẳn + con dấu tròn VS ép ra bằng lò xo (damping 12 / stiffness 260, scale 1.9→1, thấy rõ một lần vượt); thêm vòng xung kích 16f + 12 vạch tốc độ phóng xạ 7f | Ba món phải chạy cùng khung, lệch một khung là tan; biên độ rung màn phải qua ngưỡng mắt thường (tiền lệ cảm nhận được) |
| B dàn trang | Hai bên làm poster khối màu: đen mực «The old way» vs đỏ son «With Brand», mỗi bên một số lớn 340px (14 days / 1 prompt) + chú thích 44px + danh sách 32px; sau va chạm số 1.05→1 nảy lại (trễ 2f), chú thích trái trước phải sau lệch nhịp; từ 54f thanh kết luận phía dưới (logo brand mẫu + khẩu hiệu thương hiệu) đè lên khe chéo | Bản thân số là kết luận đối chiếu; đoạn dựng đặt một câu hỏi, đường mực báo trước khe chéo (chỗ dải chữ để trống không vạch chữ) |
| C lớp sáng | 3 cụm elip gradient xuyên tâm kéo dài theo đường chéo (1.35:1, xoay −34°) (#c2311a / #ff5a1f / #ffb347, trục dài 3000/2300/1700px, screen, không dùng filter blur) + dải sáng tuyến tính tràn sáng cửa phim ở mép trên phải, quét từ trên phải→dưới trái 71f | Các cụm sáng lệch vị trí xếp kéo đuôi theo hướng quét, tránh "cảm giác đèn pin" đồng tâm hoàn hảo; gradient tự nó đã mềm, bỏ blur lớn 90px |
| C đường bao cường độ sáng | ease-in (t²) leo 28f (24–52, dồn lực) → khung đỉnh giấu cắt → ease-out hội tụ 43f (dư nhiệt); đỉnh chồng 40% mặt nạ ấm toàn màn + lõi gần trắng nóng (opacity=intensity³) + điểm cắt nhấc nhẹ 2f | Leo chậm hội tụ nhanh sẽ đọc thành loé lỗi; lõi nóng chỉ cháy lên khi gần đỉnh |
| C làm nhạt | Lúc đỉnh filter của trang: brightness tăng 85%, contrast giảm 50%, saturate giảm 25%; tít hình cũ nhạt theo cường độ sáng đến ~25% | Đây là nguồn của cảm giác "cháy xuyên" — ánh sáng chỉ chồng không làm nhạt thì đọc thành dán hình; tít không nhạt theo thì điểm cắt sẽ thấy chữ đột ngột đổi |

## Lỗi đã gặp
- demo được chỉnh trên hình vẽ bằng thủ tục (A trang render brand mẫu cát ấm / B poster đối chiếu mặt giấy / C bộ ngắm brand mẫu nền tối đêm→hoàng hôn,
  câu ngắn thương hiệu bị đỉnh sáng cắt làm đôi) —
  thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến, lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Kiểu C là thủ pháp hiệu ứng sáng đầu tiên được nhập kho sau khi tiền lệ hiệu ứng sáng Q4 được mở — tuân thủ nghiêm ba ràng buộc của Q4:
  dùng đơn điểm (một video một chỗ, không rải), phát lại tốc độ bình thường tự kiểm đẹp mới tính qua,
  hiệu ứng sáng phục vụ điểm cắt chứ không phải trang trí; dùng chung video với flash-cut tính là hai lần giấu cắt bằng hiệu ứng sáng
- Vật che kiểu A phải che kín thật: trong demo lõi đặc 2600px mới chừa ra cửa sổ che kín khoảng 1 khung
  (tốc độ giữa đoạn ~530px/khung) — đổi thời lượng hoặc độ rộng quét xong trước hết tính/xem từng khung điểm cắt có lộ mép nền không,
  lộ một khe là cả trò ảo thuật lộ tẩy
- Khối chữ VS của kiểu B ngữ nghĩa chỉ hợp nội dung "đối chiếu/đối đầu" — không có quan hệ hai bên đối đầu thì
  đừng dùng như chuyển cảnh thông dụng; bỏ VS chỉ giữ va chạm thì thoái hoá thành một kiểu wipe khe chéo, yêu cầu ngữ nghĩa cũng hạ theo
- Chuyển cảnh không chồng (quy tắc giống shot-transitions): một đường nối chỉ dùng một kiểu;
  ba kiểu này chọn cùng tầng với ba kiểu shot-transitions, cùng video cùng loại đường nối đừng vừa dùng flash-cut vừa dùng kiểu C
- Ở giai đoạn bảng storyboard đã ghi từng đường nối (viết vào cột "chuyển động then chốt"), ngân sách khung trích từ cảnh liền kề (R3)

## Mã tham khảo
demos/transition/transition-hidden-cut/
(InvisibleCut.tsx / LightLeakBurn.tsx / VersusSlam.tsx)
