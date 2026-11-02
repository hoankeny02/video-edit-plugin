---
name: tension-camera-moves
Mô tả: Hai kiểu chuyển động máy quay cảm xúc — bullet-time đóng băng vòng quanh, pull-back kéo xa cô lập, máy quay "cảm nhận" thay người xem chứ không chỉ "nhìn"
Dùng cho: Ngôn ngữ chuyển động máy quay ở nút cảm xúc (chấn động/kết lại); bổ sung cho "động tác lớn phô diễn" của space-camera-moves — hai kiểu này động tác nhỏ, cảm xúc nặng
Thời lượng: một kiểu 5–6s (150–170f); cả video cộng lại ≤2 kiểu (mỗi kiểu ≤1 lần)
Năng lượng: A cao / B thấp thu lại
---

## Ý đồ
Ba kiểu space-camera-moves là phô diễn nổi bật "quay trang như vật thể 3D"; hai kiểu này ngược lại —
bản thân động tác tiết chế, toàn bộ sức nặng nằm ở ngữ nghĩa cảm xúc: A nói "khoảnh khắc này đáng dừng thời gian lại để nhìn"
(phần tử đang chuyển động bị đóng băng, máy quay đi vòng xem xét); B nói "cuối cùng chỉ còn lại một việc này"
(trong lúc kéo lùi xung quanh tắt từng lớp, treo lơ lửng một điểm kết cả video). Hai kiểu mỗi bên chiếm một ô cảm xúc,
là từ vựng trực tiếp của câu hỏi "đoạn này người xem nên cảm thấy gì" ở giai đoạn storyboard.

## Chọn hai kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A bullet-time-freeze-orbit đóng băng vòng quanh | Biểu đồ lớn lên đến nửa chừng thì cùng tia lửa phun ra từ đỉnh cột bị đóng băng (tia lửa treo giữa không trung, vệt đuôi giữ nguyên), camera trong cảnh 3D thật quanh bảng rotateY quét 52° rồi quay lại, thời gian khôi phục lớn tiếp cho xong | Khoảnh khắc đăng quang của dữ liệu/biểu đồ cốt lõi; một ô "đáng bấm đồng hồ dừng để xem" |
| B pull-back-isolation kéo xa cô lập | Từ cận cảnh thẻ chính phát sáng kéo lùi, 8 thẻ anh em theo khoảng cách lệch nhịp tắt, nền chìm đen, thẻ cô độc treo giữa nền tối | Kết thúc thu lại; màn cảm ơn "cả video chỉ vì con số này" |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|----------|--------|----------|
| A hai đồng hồ | Hoạt ảnh nội dung ăn `eff` (tích phân dốc tốc độ: 8f smooth phanh dừng → đóng băng 52f → 8f khôi phục), camera ăn f thực | Điểm sống còn: trong thời kỳ đóng băng nội dung phải mắt thường thấy hoàn toàn đứng yên, mà camera vẫn động — hai đồng hồ ai lo việc nấy; dừng cứng khởi cứng không có cảm giác đổi tốc của bullet time |
| A vòng quanh | Cảnh preserve-3d perspective 1800 (bảng / tia lửa có z độ sâu / sàn lưới / tường lưới chấm xa): rotateY 0→-52° (26f smooth) → đỉnh trôi chậm 12f → về 0 (22f swift), đồng bộ rotateX nâng 6°, đẩy gần 160px | 50–55° là giới hạn dưới của "đi vòng ra mặt bên xem"; >70° bảng thành tờ giấy lộ tẩy; không có vật tham chiếu độ sâu (một bảng + nền thuần) thì đọc không ra là camera đang đi vòng |
| A chuyển động bị đóng băng | Chiều dài vệt đuôi tia lửa, motion blur cuộn của bộ đếm đều tính theo tốc độ đồng hồ nội dung | Lúc đóng băng chúng giữ hình thái "đang chuyển động" — đóng băng là khoảnh khắc chứ không phải vật tĩnh |
| B kéo lùi | scale 2.2→0.62 / 110f Easing.out(cubic), origin khoá tâm thẻ chính, bố cục theo CSS zoom 2.2× rồi thu nhỏ | 20f đầu thẻ chính vẫn choán khung hình, mở đầu là cận cảnh không cần thêm hold; chữ cận cảnh phóng bằng transform sẽ nhoè (Q2) |
| B tắt dần | Thẻ anh em sắp theo khoảng cách hypot, từ khung 30 cứ 8f một thẻ, trong 16f opacity→0 (EASE.out) + brightness→0.3 + mất nét 5px + chìm 0.97; nền 60–110f từ đáy sáng mềm cross-fade chìm vào nền sâu ngả sắc | Tắt từ gần đến xa = "thế giới sụp tối ra ngoài"; tắt loạn thứ tự đọc thành lỗi |
| B quầng sáng | Thẻ chính hai lớp box-shadow trắng lạnh 60–100f fade vào, mép trên nhận sáng đồng bộ hiện ra | Quầng sáng là lời chứng thị giác của "chỉ còn nó", đồng bộ với chìm đen mới thành lập |
| Kết thúc | Hai kiểu động tác xong hold ≥30f (A chỉ để ánh sáng thở cực chậm; B 110–150f đứng yên thật) | R1; kiểu B là dấu chấm hết của cả video, đứng yên cho đủ 40f+, có thể thêm một câu kết trong không gian màn hình |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Kiểu A với speed-ramp-freeze/impact-feedback cùng là thao túng thời gian, cùng một cảnh đừng chồng dùng
  (remap khung đánh nhau); đóng băng của A là "dừng cho bạn xem"+camera động, định hình của speed-ramp-freeze
  là "dừng lại để chú thích" — chọn theo ngữ nghĩa chứ không theo hình thức giống
- Kiểu B đặt ở cuối rồi nối outro-group-photo-launch sẽ đánh nhau (một thu một phóng), chọn một trong hai

## Mã tham khảo
demos/camera/tension-camera-moves/
(BulletTimeFreezeOrbit.tsx / PullBackIsolation.tsx)
