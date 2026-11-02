---
name: scan-bracket-sweep
Mô tả: Tài liệu bật lên giữa khung, bốn góc hạ khung ngắm chữ L, một dải sáng quét kéo vệt gradient quét qua lại trên tài liệu 5 lượt: tài liệu đứng yên suốt, chỉ có ánh sáng đang đọc nó
Dùng cho: Cảnh quay quá trình "đang phân tích/kiểm tra nội dung này"; trình diễn năng lực của sản phẩm tài liệu; đoạn giữa của chuỗi tải lên → phân tích
Thời lượng: khoảng 5.0s (150f@30fps)
Năng lượng: trung bình thấp (cơ học, tiết chế, nhịp nằm hết ở hơi thở của lượt quét qua lại)
---

## Ý đồ
Để người xem hiểu "thứ này đang được máy đọc qua từng dòng". Khung ngắm trước tiên khoanh đối tượng lại (tuyên bố kiểm tra
đối tượng), dải sáng quét rồi đi qua lại hết toàn bộ (tuyên bố quá trình kiểm tra). Điểm sống còn là **bản thân tài liệu hoàn toàn đứng yên**:
một khi tài liệu cũng động thì người xem không phân biệt được là "đang được kiểm tra" hay "đang tải".

## Cốt lõi chuyển động
- Tài liệu `seg(0→0.11, outCubic)` bật từ scale 0.86 lên 1, opacity đi `dp*3`
  sáng đầy trước, vào vị trí sớm hơn phóng to: trước "có mặt" rồi mới "vững"
- Khung ngắm chữ L 34px ở bốn góc hạ vào vị trí lần lượt theo stagger `i*0.022`, mỗi cái đi hết 0.055,
  thu vào từ phía ngoài dọc đường chéo với dịch chuyển 8px (easing overshoot, vượt nhẹ khoảng 8% rồi chốt)
- Cửa sổ quét `t 0.17→0.95` cắt thành 5 lượt strict linear, trong lượt `inOutSine`
  hai đầu chậm giữa nhanh, cuối chừa 12% dừng hoàn toàn (`local=(raw-pi)/0.88`)
- Dải sáng = lõi sáng chàm 1.2px + quầng mềm đối xứng 10px + vệt kéo; vệt kéo dài nhất 82px, `SCAN .2→0`
  nhân màu, độ dài co giãn theo tốc độ quét (chỗ dừng cuối lượt thu về 0, đổi chiều không nhảy); hướng lật theo `dir`:
  khi đi xuống treo phía trên dải sáng, khi đi lên treo phía dưới, gradient đảo ngược đồng bộ
- Hàng bảng mà lõi sáng đi qua được chiếu sáng nhẹ (nền hàng SCAN 9%, suy giảm Gauss): ánh sáng đang đọc, tài liệu không động
- Cả dải sáng được cắt trong lớp `overflow:hidden` cùng bo góc 10px với tài liệu,
  `0.16→0.20` hiện dần, `0.93→0.99` mờ đi

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tài liệu bật vào | scale 0.86→1, t 0→0.11 outCubic | Giá trị đầu dưới 0.8 thành "bay từ xa tới", bật vào phải biên độ nhỏ mới giống UI |
| Khung ngắm | dài cánh 34px, nét đầu tròn 1.6px, nở ra ngoài −7px; stagger 0.022 / mỗi cái 0.055 | Bốn góc xuất hiện cùng lúc đọc thành khung viền tĩnh; lệch 0.022 là đủ đọc ra "lần lượt hạ xuống" |
| Số lượt quét | PASSES=5, cửa sổ t 0.17→0.95 linear | 3 lượt không đủ đọc thành "qua lại", từ 7 lượt trở lên trong 5s mỗi lượt quá nhanh |
| Easing trong lượt | inOutSine + 12% dừng cuối | Dừng là chỗ lấy hơi "nhìn rõ lượt này"; bỏ đi thì thành lắc qua lại đều |
| Dải sáng | lõi sáng 1.2px + quầng mềm + vệt kéo ≤82px SCAN .2→0 (multiply) | Đường quá dày (>4px) đọc thành mép mặt nạ chứ không phải ánh sáng; vệt kéo dùng đen xám đọc thành bẩn |
| Hướng vệt kéo | đi xuống top:−tail / đi lên top:0, gradient lật cùng; tail theo tốc độ | Chỉ lật một trong hai → vệt kéo chạy ra phía trước chuyển động, đọc thành "ánh sáng đang hút ngược"; vệt kéo dài cố định khi đổi chiều sẽ nhảy cả khối sang phía bên kia |
| Lớp cắt | cùng bo góc 10px overflow:hidden với tài liệu | Lọt ra ngoài tài liệu là "quét khung hình" chứ không phải "quét tài liệu" |

## Lỗi đã gặp
- Dải sáng phải được cắt trong bbox của tài liệu và bo góc khớp tài liệu: lọt ra một chút là mất ngữ nghĩa "quét
  tài liệu này"
- `top` của vệt kéo và hướng gradient là hai chỗ viết độc lập, đổi hướng quét phải đổi cùng,
  sót một chỗ là xuất hiện cảm giác phản vật lý "vệt đuôi ở phía trước"
- Dài cánh 34px và nở ngoài −7px của khung ngắm được phối theo kích thước tài liệu 300×178; thay ảnh chụp thật
  phải tính lại theo kích thước mới, dài cánh vượt 1/4 cạnh ngắn là đè lên nội dung
- Hai biến màu: INK (khung ngắm + văn bản) và SCAN (lõi sáng + quầng mềm + vệt kéo + chiếu sáng hàng), đổi skin chỉ đổi hai biến này

## Mã tham khảo
demos/effects/scan-bracket-sweep/
(ScanBracketSweep.tsx)
