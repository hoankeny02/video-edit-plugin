---
name: slam-entrance-moves
Mô tả: Ba kiểu đập vào năng lượng cao: kanada-perspective-snap dừng gấp phối cảnh kiểu Kanada, score-slam đập tỷ số xuống, impact-burst-kit bộ xung kích điểm đáp (lan sang thẻ lân cận)
Dùng cho: Vào cảnh bằng cú đấm nặng cho thẻ nhân vật chính/thẻ KPI; impact-feedback lo phản hồi sau khi vào vị trí, thẻ này lo việc vào cảnh tự nó đã là xung kích
Năng lượng: cao
Thời lượng: đoạn động tác một kiểu 6–22f + dư chấn xung kích ~16f + hold ≥45f (demo: A 120f / B 135f / C 140f)
Nhãn: ui-entrance
---

## Ý đồ
Trần độ mạnh của từ vựng vào cảnh trong thư viện trước nay là "chia bài" của deck-deal-flyin: nhanh nhưng không nặng.
Thẻ này bổ sung bậc "đập", ba hương vị: A là cảm giác hướng: thẻ mang phối cảnh phóng đại cỡ mắt cá
áp sát ống kính quăng vào, "bốp" một tiếng bật phẳng, phong thái phóng khoáng kiểu Kanada trong anime; B là cảm giác trọng lượng: thẻ KPI từ
trước ống kính kích thước 2.6 lần đập xuống, vòng + hạt bụi + rung màn hình ba món nổ cùng frame, sức nặng của
cửa sổ bật tỷ số thể thao; C là cảm giác truyền dẫn: trên bộ ba của B, khi mép sóng xung kích quét qua thẻ lân cận trái phải thì
đẩy chúng ra nhìn thấy được rồi bật về, "cú này làm rung cả hàng xóm", một việc nói rõ lớn nhỏ của lực.
Chọn kiểu theo nhu cầu kể chuyện: báo cho người xem "nó đến rồi" dùng A, "nó rất nặng" dùng B, "nó làm rung
cả khán phòng" dùng C.

## Chọn kiểu (ba kiểu)
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A kanada-perspective-snap | perspective 260→1800px + rotate3d 62°→0 + scale 1.8→1 quăng vào 18f (tư thế thu chậm hơn dịch chuyển), 5f cuối vượt +6° spring bật phẳng + đường tập trung, bóng xiên dài thu thẳng | Một thẻ ra mắt phóng khoáng; tông thiên về anime/nhẹ nhàng |
| B score-slam | Thẻ từ trước ống kính scale 2.6/rotate 5° sáu frame ease-in(quad) đập xuống, frame điểm đáp vòng xung kích + mảnh vỡ tia lửa + rung màn hình + loé trắng cùng frame, số tỷ số chậm 3/6f hạ xuống lần thứ hai | Số nặng ký loại KPI/tỷ số ra mắt |
| C impact-burst-kit | Thẻ chính từ trước ống kính đập vào ô trống của trang + bộ ba của B + mép sóng xung kích tính chính xác theo bán kính-khoảng cách frame quét qua thẻ lân cận, thẻ lân cận đẩy ra 34px + rotate ±3.5° bật lại tắt dần | "Cả khán phòng rung" khi trên trang đã có thẻ lân cận |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A quăng vào | 18f: translateX −1350→0 đi EASE.snappy (dừng gấp), phối cảnh/xoắn/phóng đi đường cong thu muộn bezier(.62,0,.3,1) 16f: thẻ "xoắn" lao vào vị trí, vài frame cuối mới vỗ phẳng; theo tốc độ x thêm SpeedBlur ngang (0.2×tốc độ, ≤26px) + 7 đường tốc độ phía sau | Nhanh hơn 12f thì không thấy méo mắt cá, chậm hơn 24f thì xì hơi; tư thế và dịch chuyển cùng đường cong thu cùng lúc thì vài frame trước khi tới nơi đã phẳng rồi, cảm giác mắt cá chỉ còn frame đầu |
| A chốt | rotateY 15–20f xông tới +6°, từ 20f spring(damping 16) về 0 + rung màn hình 8px 2f + 48 đường tập trung 9f lùi tản ra ngoài + bóng xiên dài thu thẳng; chữ trong thẻ chốt chậm 3f (tên phim skew −10° thu thẳng) | "Bốp" nằm ở cú vượt đích bật lại, không phải lúc dịch chuyển kết thúc; đường tập trung quá 10f đọc thành sticker hiệu ứng |
| B đập xuống | 0–9f treo trước ống kính (2.75→2.6, mờ 10px, nửa trong suốt thấy được nền) → 9–15f ease-in(quad) đập tới 0.965 → spring(damping 14) về 1 | Hạ xuống bằng ease-out là "đặt xuống", ease-in mới là "đập" |
| B bộ ba | vòng xung kích đường kính 120→1500px/16f (lõi trắng 9→1.5px + quầng mềm vàng) + 14 mảnh kính/lá vàng đa giác bay 280–580px (+16 tia lửa) + rung màn hình 18px suy giảm mũ 5f (thiên dọc) + loé trắng 2f | Phương án gốc (720px/bụi 10px/rung 8px) mọi mức đều không cảm nhận được, render thực đã ×1.5–2; vòng dày đen đặc/bụi khối đen đọc thành "sticker" |
| B điểm sống còn tách rời | "khuếch tán" của vòng/bụi dùng out-cubic, "tan" dùng thời gian frame tuyến tính | Cùng dùng out-cubic thì đoạn đầu chạy quá nhanh, vừa nở ra đã mờ mất |
| C frame lan sang | Mép sóng giải ngược theo khoảng cách tới tâm thẻ lân cận (bán kính vòng 100→1100/16f, khoảng cách 514px ≈ 3f sau điểm đáp); đường bao cos(t/2)·e^(−t/8), 40f kẹp cứng về 0; khoảnh khắc đẩy ra thêm vệt mờ ngang theo tốc độ | Thẻ lân cận động cùng frame với thẻ chính đọc thành rung cả trang, chậm 3f mới là "bị lan tới" |
| C treo tích lực | 0–16f thẻ chính treo phía trên ô trống: nhấc lên 20px, scale 1.55→1.6 (smooth), bóng tiếp xúc trong ô đặc dần theo độ cao, rồi 16–22f ease-in(cubic) đập vào ô | Đoạn treo dừng chết đọc thành "kẹt rồi"; biên độ tích lực lớn hơn 30px thì thành động tác khác |
| Độ sâu trường ảnh | B/C khi gần ống kính (scale lớn) thì làm mờ theo độ cao (B ≤10px, C ≤7px), hạ xuống thì nét | Phần tử gần ống kính nét sắc lại không đọc ra "đập xuống từ trước ống kính" |
| Kết | Mọi dư chấn về 0 rồi đứng yên thật ≥45f | Hold của cú đấm nặng cho gấp đôi bình thường (cùng tiền lệ beat-cut A) |

## Lỗi đã gặp
- Demo được chỉnh bằng nội dung quảng bá của brand mẫu (A thẻ công chiếu phim phát hành / B tỷ số chung cuộc "Shotcraft vs Keyframes" / C thẻ Launch film của trang thông số video thành phẩm); thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Trên cảnh sáng (C), vòng xung kích phải lót một đĩa áp lực trắng làm nền, bản thân vòng dùng màu nhấn bão hoà; cảnh tối (A/B) dùng lõi trắng + quầng màu;
  vòng trắng trên nền sáng / vòng đen trên nền tối đều gần như không thấy
- Cả ba kiểu đều có rung màn hình, họ rung màn hình (impact-feedback) trong cùng một cảnh quay
  chỉ được có một nguồn rung; giữa ba kiểu với nhau trong cùng cảnh quay cũng chỉ chọn một
- Phụ thuộc mạnh vào âm thanh: "bốp" của A, tiếng nổ của B/C phải ghim cùng frame (sound-design §4.5),
  bản không tiếng của B/C thì bộ ba đọc thành "thẻ đang co giật"
- Với kiểu C, thẻ lân cận phải có mặt ổn định ≥15f rồi mới bị lan tới: thẻ lân cận mình còn đang vào cảnh mà bị đẩy ra,
  chuỗi nhân quả không đọc ra
- Cả video đập vào ≤2 lần; từ ba lần trở lên lần nào cũng vang thì bằng lần nào cũng không vang (P4)

## Mã tham khảo
demos/effects/slam-entrance-moves/
(ImpactBurstKit.tsx / KanadaPerspectiveSnap.tsx / ScoreSlam.tsx)
