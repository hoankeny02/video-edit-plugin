---
name: gauge-readout-moves
Mô tả: Hai kiểu đọc số đồng hồ đo: needle-sweep-selftest kim quét hết cung (tự kiểm lúc đánh lửa, kim vung hết cả cung rồi rơi về giá trị thật) và tape-scroll-fixed-pointer băng cuộn kim đứng yên (kim không động, băng vạch cuộn qua + nước rút phanh)
Dùng cho: Nghi thức mở đầu dashboard/công bố chỉ số hiệu năng; A cảm giác khởi động nhiều mặt đồng hồ, B bước nhảy lớn của một chỉ số
Thời lượng: A 140f (4.7s) / B 150f (5s)
Năng lượng: khá cao (kiểu nghi thức cơ học)
---

## Ý đồ
Biến "báo số" thành động tác cơ thể của đồng hồ đo: A là tự kiểm khi đánh lửa của ô tô: ba mặt đồng hồ xếp cạnh nhau trong thẻ,
kim trước tiên "xoẹt" vung hết cả cung (270°), các vạch quét qua lần lượt sáng lên, rồi spring rơi về chốt giá trị thật,
nhiều đồng hồ lệch nhịp thành sóng, cùng frame chốt thì số dưới mặt đồng hồ bật ra, sáng thang đo trước rồi báo số, cảm giác tuyên thệ mở đầu;
B là ngữ pháp băng tốc độ của máy bay: cửa sổ đọc số + kim ghim chết ở đường giữa khung hình, băng vạch chạy suốt chiều cao khung hình cuộn nguyên khối qua sau cửa sổ, trước tiên bám giới hạn trên cũ bò chậm, sau khi nâng cấp thì nước rút
(đỉnh ~100px/f), cuối cùng spring phanh đưa băng lắc ngược vượt đích, "thế giới động, kim không động",
độ lớn của số trở thành khoảng cách dịch chuyển nhìn thấy được.

## Chọn kiểu (hai kiểu)
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A needle-sweep-selftest | Mặt đồng hồ và vành ngoài sáng lên → kim chiều đi 12f ease-out vung hết cung (các vạch quét qua lần lượt sáng, rơi về trong 24f) → spring chiều về vượt ~8° lắc lại rồi chốt giá trị thật; ba đồng hồ lệch nhịp 4f; cùng frame chốt thì số dưới mặt đồng hồ bật ra bằng overshoot, tên chỉ số mờ hiện, sau khi tất cả chốt xong thì viên thuốc tự kiểm Running self-test… → Ready to render | Mở đầu dashboard/nghi thức hệ thống sẵn sàng |
| B tape-scroll-fixed-pointer | Băng vạch cả chiều cao khung translate: bò chậm đội đường giới hạn trên cũ→đường giới hạn trên đứt→chuẩn bị kéo lùi 5→nước rút 22f (đỉnh ~100px/f, motion blur dọc)→spring phanh vượt đích lắc lại dừng vị trí, giới hạn trên mới dừng vào kim; số đọc trong cửa sổ làm mới đồng bộ | Bước nhảy lớn của một chỉ số (hiệu năng gấp đôi/nâng hạn mức) |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A biên độ vung cung | thang đo đầy 270°, tới đỉnh là về | Chỉ vung tới giá trị thật = không có cảm giác nghi thức tự kiểm; hết cung rồi mới rơi về mới là "sáng thang đo trước"; vạch kim quét qua chiều đi (kể cả vùng đỏ) lần lượt sáng |
| A vượt đích | đoạn rơi về lắc lại ~8° (tính ngược giảm chấn spring theo hành trình) | Không vượt đích đọc thành đồng hồ điện tử; vượt đích = khối lượng của kim cơ học |
| A lệch nhịp | 4f/đồng hồ (trái→giữa→phải) | Vung đồng loạt đọc thành copy paste; lệch nhịp mới thành sóng |
| B tốc độ nước rút | 5px/đơn vị, đỉnh ~100px/f (đoạn nhảy lớn) | Chậm thì đọc thành leo đều, "thế giới động" không còn thành lập; băng càng dài càng lớn, càng phải kèm motion blur dọc |
| B phanh | spring vượt đích (lao quá rồi bật lại dừng vị trí) | Lắc ngược của phương án gốc từ vựng là nguồn gốc của tiếng "keng", dừng thẳng thì tiếc |
| Đứng yên thật | Sau khi dừng vị trí ≥30f khoá chết toàn bộ (đồng hồ cuối của A chốt ~66f, B 110f khoá hằng) | Loại kim tối kỵ trôi đuôi |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Cùng lô ring-close-overfill (khép vòng đầy tràn) bị "sửa rồi xem lại" không ghi chú: loại tiến độ vòng
  chờ làm lại, đừng vội gộp làm kiểu thứ ba
- Mặt đồng hồ của A là SVG tự vẽ (vạch cung + kim), thực chiến dán dashboard thật thì ưu tiên tìm
  cận cảnh thành phần gauge có sẵn trong trang, không có mới tự dựng
- Âm thanh: A vung kim một tiếng "xoẹt" + chốt "tách" (nhiều đồng hồ lệch nhịp mỗi cái một tiếng); B đoạn nước rút
  tiếng cuộn tần số thấp, phanh một tiếng "keng" đục

## Mã tham khảo
demos/data/gauge-readout-moves/
(NeedleSweepSelftest.tsx / TapeScrollFixedPointer.tsx)
