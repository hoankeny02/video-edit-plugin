---
name: speed-ramp-freeze
Mô tả: Thủ pháp nhịp remap phi tuyến số frame — chú thích đóng băng (chảy→đóng băng khoanh chú thích→rã đông)
Dùng cho: Trong dòng thẻ/cuộn ngang dài "dừng lại một điểm trọng tâm cho người ta xem"; giảng giải dạy học, bối cảnh đánh giá
Thời lượng: toàn bộ chú thích đóng băng 158f (≈5.3s, đoạn đóng băng 67f ≥45f)
Năng lượng: khá cao (tương phản tốc độ tự nó là một beat năng lượng)
---

## Ý đồ
Dòng chảy đều đọc thành PPT (R2), toàn bộ chảy nhanh thì khán giả không bắt được trọng điểm (R3). Chú thích đóng băng dừng hẳn lại
trong một chuyển động — bút dạ khoanh trọng điểm rồi mới đi tiếp. Gốc kỹ thuật là remap số frame (độ dốc chính là tốc độ),
ngữ nghĩa là "dừng giờ học gạch trọng điểm".

## Cốt lõi chuyển động
- Hoạt ảnh nguồn đều, frame đầu ra remap phi tuyến lên frame nguồn (độ dốc chính là tốc độ): đoạn chảy độ dốc 1 (26px/frame nguồn) →
  đoạn đóng băng độ dốc 0 → đoạn rã đông smootherstep; **blur liên động tốc độ** — theo tốc độ thực tế sau remap cho blur có hướng
  (Polish SpeedBlur, |v|<8px/f không gắn bộ lọc), đoạn đóng băng render trần; CameraMotionBlur lấy mẫu nhiều lần sẽ nhuộm màu
  texture trang, thẻ này không dùng
- Độ dốc đoạn đóng băng =0 (chuyển tức thời, không có nhập chậm — đóng băng phải dứt khoát); frame đóng băng đó cho tín hiệu "bấm tạm dừng":
  chớp trắng màn trập 3f, bốn góc khung ngắm cả khung bật vào, mã thời gian từ LIVE chạy chữ chuyển sang PAUSED rồi dừng;
  bút dạ màu nhấn siêu elip một nét khoanh 10f vẽ viền (stroke-dashoffset, 1.08 vòng, thu nét không khép) khoanh mục tiêu +
  thân mũi tên 6f + đầu mũi tên 3f chấm đề, feTurbulence (scale≈6) cho rung vẽ tay, rồi nối một dòng chú thích chữ đậm 68px +
  gạch dưới vẽ tay + chữ ký; đoạn rã đông smootherstep (ease-in khởi động) 22f chạy hết một tấm thẻ,
  độ dốc trung bình >1 để bù thời lượng, mực 8f mờ đi, nhưng ở góc thẻ mục tiêu để lại một chiếc ghim bình luận rời cảnh cùng thẻ
- Thẻ mục tiêu căn vị trí vào giữa màn và bị "nhấc lên" (nâng lên + phóng 3–5% + bóng đậm hơn), các thẻ còn lại lùi tối / giảm bão hòa;
  khi thẻ rộng 600px, texture thẻ 2x là lấy mẫu xuống, tấm nào cũng sắc nét (đối tượng nhìn chằm chằm/khoanh chú thích phải sắc nét, ở giữa)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng đóng băng | ≥45f | ngắn thì nhìn chằm chằm không thành lập (R3 thà chậm đừng nhanh) |
| Bù rã đông | smootherstep 22f chạy hết một tấm thẻ (độ dốc trung bình >1) | rã đông quá chậm cả video lề mề; không bù thì thời gian đóng băng ăn mất đọc thành nguội cảnh |
| Viền khoanh chú thích | 10f vẽ xong + rung scale 6 | quá chậm như hoạt ảnh loading; không rung như chú thích máy móc |
| Tín hiệu tạm dừng | chớp trắng màn trập 3f + bốn góc khung ngắm + mã thời gian PAUSED | không có tín hiệu thì khán giả không phân biệt được "đóng băng" và "giật" |

## Lỗi đã gặp
- Chốt frame SFX theo **frame đầu ra** không theo frame nguồn (hành động hình diễn ra trên trục thời gian đầu ra);
  ô foley: đóng băng phối tiếng sột soạt bút dạ (S4), thẻ này lúc chính thức chưa phối, thực chiến bổ sung
- Chú thích đóng băng một video 30s ≤2 lần (nguyên tắc tiết chế)
- Tham số chỉnh qua tư liệu giữ chỗ rồi chính thức, chưa phải bản chốt thực chiến, sau lần thực chiến đầu phải kiểm chứng lại

## Mã tham khảo
demos/rhythm/speed-ramp-freeze/
(FreezeAnnotateReal.tsx)
