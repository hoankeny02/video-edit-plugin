---
name: wall-reveal-moves
Mô tả: Hai kiểu vào cảnh hàng loạt cả bức tường — bento sáng từng ô, vẽ nét bản thiết kế thành hình, tất cả hiện ra tại chỗ không dịch chuyển, bổ sung cho kiểu bay vào dịch chuyển của deck-deal-flyin thành ma trận phẩm loại
Dùng cho: Ra mắt tổng thể của tường tính năng/tường thẻ/giao diện cả trang; đoạn nội dung đã ở đúng chỗ, cần "hiện hình" chứ không phải "đổ vào"
Thời lượng: mỗi kiểu khoảng 5s (A 150f / B 150f @30fps, gồm hold dựng cảnh và kết tĩnh)
Năng lượng: trung bình
---

## Ý đồ
"Một bức tường nội dung ra mắt thế nào" trong thư viện trước đây chỉ có một đáp án là deck-deal-flyin — năng lượng cao, kiểu dịch chuyển,
"đồ đạc đổ vào". Nhưng không phải bức tường nào cũng nên đổ vào: đoạn thương hiệu phải trang trọng,
"từ thiết kế đến vật thật" phải kể công đoạn. Hai kiểu này chung điểm là **vào cảnh hàng loạt không dịch chuyển**: phần tử hiện hình tại chỗ,
dàn trang từ khung đầu đã thành lập, người xem nhìn là "mặt sóng thay đổi trạng thái quét qua một bức tường" chứ không phải "vật thể bay".
Chọn kiểu trước hết hỏi một câu: bức tường này nên "đổ vào" hay "sáng lên"? Cái trước đi deck-deal-flyin, cái sau vào thẻ này.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A bento-light-up sáng từng ô | Tường bento 3×2 nền tối (hai hàng rộng hẹp bổ sung nhau 600/420/420 ↔ 420/420/600, mặt thẻ tối) ép tối chờ lệnh, sao chổi màu nhấn lần lượt chảy vẽ viền từng ô một vòng, nội dung ngay sau đó sáng lên trồi lên, sáng hết thì camera đẩy chậm thu lại; nhãn trên tường là logo + wordmark brand mẫu, tiêu đề chính "Every shot, tuned in one place."  | Đoạn thương hiệu nền tối/nội dung trang trọng; tổng quan tính năng nhịp trầm ổn |
| B wireframe-draw-on vẽ nét bản thiết kế thành hình | Giao diện trước hết được SVG đường mảnh bản thiết kế vẽ theo nhóm, rồi một đường dọc phát sáng màu nhấn quét từ trái sang phải, chỗ quét qua khung dây thực thể hoá thành giao diện thật (demo là workbench của brand mẫu, trong ô vuông logo ở sidebar vẽ ra logo brand mẫu) | Câu chuyện "từ thiết kế đến vật thật/từ ý tưởng đến sản phẩm"; sản phẩm ra mắt tổng thể lần đầu |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Nhịp A | hold 20f → mỗi ô cách 12f lần lượt kích hoạt (sáu ô ~96f sáng hết) → scale 1→1.04 đẩy chậm 25f (bezier 0.33,0,0.2,1) → kết tĩnh | Tầng nối 12f là điểm cân bằng giữa "từng ô rõ ràng" và "cả tường lề mề"; số ô tăng có thể ép xuống 8–10f, nhưng khoảng cách đều tự nó là nguồn của cảm giác trang trọng của kiểu này, đừng học chia bài tăng tốc |
| Một ô A | trạng thái tối opacity 0.18 + translateY 20px; SVG rect pathLength=100 vẽ viền 8f: đoạn sao chổi 22% chu vi (#e8b45e quầng Gauss 6px + #ffe3ae lõi sáng 2.5px) dẫn đầu, sau lưng để lại viền mảnh 1.5px; vẽ viền quá nửa (+6f) nội dung back-out(0.3,1.4,0.5,1) nảy ra 8f sáng lên vào vị trí; vẽ xong +12f dòng sáng thoái lửa về viền mảnh sáng thường trực 0.4 | Vẽ viền và nội dung nảy ra phải **tiếp sức chứ không đồng bộ** — cùng khung bắt đầu đọc là cả ô loé hiện; xung quầng sáng giữa đoạn sáng lên dùng parabol lit·(1−lit)·4, biên độ đỉnh lệch nhẹ theo seed mỗi ô (băm sin, cấm ngẫu nhiên thật) |
| Vẽ nét B | hold 20f → nhóm lệch nhịp mỗi nhóm 30f vẽ xong: sidebar bắt đầu 20f/thanh trên 30f/6 thẻ 40+i*3f/biểu đồ đường 52f; SVG pathLength=1 + dashoffset 1→0, bản thiết kế xám xanh lạnh #6c7894 (khung ngoài 1.6px / chi tiết trong 1.25px) round, nền lưới chấm xanh nhạt 24px + dấu cắt góc thẻ | Nhóm lệch nhịp là nguồn của cảm giác "tay đang vẽ", tất cả cùng khung hạ bút đọc là máy in; đường giữ chỗ trong thẻ lại lệch nhịp mịn +3f, độ dài ngắn lệch nhẹ bằng băm seed |
| Thực thể hoá B | 88–118f lớp thực thể clip-path inset(0 right% 0 0) mở từ trái sang phải 30f, bezier(0.55,0,0.25,1); mép trước theo đường dọc màu nhấn 4px (#ffc46b + boxShadow quầng hai lớp), 86–92f hiện dần, 112–120f phai đi; sau lưng đường dọc một đoạn ánh ấm mờ dần 260px (dư nhiệt vừa hiện hình) | Vị trí đường dọc và mép trước clip phải do cùng một giá trị scan điều khiển, bất đồng bộ đọc là lộ lỗi; giữa đoạn vẽ nét và đoạn quét chừa ~6f thở (82→88f), khung dây vừa vẽ xong đã quét ngay thì đọc là làm vội |
| Kết tĩnh | sau khi động tác của cả hai kiểu đã yên, đứng yên thật ≥15f (A tính từ sau khi đẩy chậm kết thúc, B tính từ sau khi đường quét phai đi) | Tiền lệ nhịp thở R1: trong lúc đứng yên mọi thuộc tính khoá chết, kể cả quầng sáng/bóng/ánh sáng còn sót |

## Lỗi đã gặp
- **demo được chỉnh qua trên tư liệu thang xám/giữ chỗ — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật**
- Viền màu nhấn/đường quét của A/B thuộc phạm trù "hiệu ứng sáng chất lượng cao một điểm" (hợp lệ trong ba ràng buộc Q4), nhưng một video
  sáng cả tường ≤1 lần (P4 khử trùng thủ pháp) — A và B cùng dùng trong một video là tính hai lần hiệu ứng sáng cả tường, chọn một
- Hình học khung dây của kiểu B phải khớp từng pixel với bố cục lớp thực thể (demo là xếp tay theo FakeDashboard A),
  đổi tư liệu phải sắp lại khung dây — không khớp thì khoảnh khắc đường quét đi qua phần tử nhảy vị trí, lộ ngay; đổi tên brand / logo
  cũng tính là đổi tư liệu (độ rộng chữ đổi, các phần tử sau breadcrumb sẽ dịch cả nhóm sang phải), độ dài đường phải đối lại theo độ rộng chữ đo thực của lớp thực thể
- Cả hai kiểu đều là "hiện hình tại chỗ", đừng trộn vào vào cảnh dịch chuyển (như khi sáng từng ô lại thêm bay vào translateX) —
  nhu cầu dịch chuyển thì đi deck-deal-flyin, lai giống thì cả hai đầu đều không giống
- Trạng thái tối opacity 0.18 của kiểu A phụ thuộc nền tối (#2a2a28) mới thành lập, nền sáng thì ép tối đọc là lỗi phai màu

## Mã tham khảo
demos/ui-entrance/wall-reveal-moves/
(BentoLightUp.tsx / WireframeDrawOn.tsx)

Trạng thái triển khai: cả hai kiểu đều có mã tham khảo.
