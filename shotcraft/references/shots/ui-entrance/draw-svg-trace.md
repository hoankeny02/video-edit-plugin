---
name: draw-svg-trace
Mô tả: Khoanh nét mọc ra — một đường mực có đầu bút chạy dọc đường viền phần tử một vòng để "vẽ" nó ra, khoảnh khắc khép kín nháy đen trao gậy, nội dung hiện dần; cùng bộ thủ pháp có thể gạch chân tiêu đề
Dùng cho: Phần tử đơn lẻ (thẻ/biểu đồ/tiêu đề) được điểm tên khi vào cảnh; thủ pháp cấp phần tử (vẽ nét bản thiết kế cấp cả trang thuộc kiểu B của wall-reveal-moves)
Thời lượng: 132f (báo trước 10f + vẽ viền 40f + nháy đen trao gậy 16f + gạch chân 18f + hold 40f, khoảng 4.4s)
Năng lượng: trung bình
Nhãn: typography
---

## Ý đồ
"Vẽ ra" là ẩn dụ vào cảnh thuận tay nhất của thẩm mỹ giấy mực: phần tử không bay vào cũng không mờ dần hiện lên,
mà bị một cây bút vô hình vẽ ngay tại chỗ. Kiểu B của wall-reveal-moves trong thư viện đã có
bản bản thiết kế cấp cả trang (vẽ từng đoạn khung dây toàn màn hình + sáng vùng), thẻ này là **bản cận cảnh cấp phần tử** của nó —
một đường, một chủ thể, một lần khép kín, đầu bút nhìn thấy được, hướng đọc được, hợp với khoảnh khắc điểm tên
"tiếp theo nói về nó". Cách dùng thứ hai là mọc gạch chân tiêu đề: cùng bộ thủ pháp bản ngắn 18f, gạch một nét tay cho từ trọng điểm
nhấn mạnh, đồng tộc với token thẩm mỹ bút dạ.

## Cốt lõi chuyển động
- **Khỏi đo chu vi**: SVG rect/path đặt `pathLength={1}`, strokeDasharray="1",
  dashoffset 1→0 (40f Easing.inOut(cubic)) — không dùng getTotalLength
- **Đầu bút**: cùng đường đó chồng thêm ba đoạn dash ngắn mảnh dần (0.04/6.4px → 0.024/8px → 0.011/9.6px), dashoffset = độ dài đầu bút − p,
  tự nhiên chạy ở đầu nhất; thêm một mũi bút đặc định vị chính xác theo độ dài cung hình chữ nhật bo góc (kèm bóng đổ);
  không có đầu bút thì chỉ là "viền đang dài ra", có đầu bút mới là "có người đang vẽ"
- Báo trước: 0–12f đầu bốn góc mọc dấu cắt (đường canh in ấn, lệch nhịp 2f), bên dưới là một lớp lưới chấm giấy vẽ rõ ở giữa, mờ dần bốn phía —
  khung đầu tiên đã có hình, người xem biết trước "ở đây sắp vẽ một thứ"; lúc khép kín dấu cắt bật ra ngoài 22px và phai đi
- Nháy khép: 50–52f nét viền xung lên đen thuần + đậm lên 6→11px, 52–58f out rơi xuống
  — trên nền trắng thì làm đậm và dày chứ không dùng toả sáng (tiền lệ)
- Trao gậy: 56–66f lớp nét viền phai đi, viền sợi tóc của chính phần tử hiện dần; từ 50f đáy thẻ lên mực, thẻ nâng khỏi mặt (bóng mọc ra),
  nội dung từ trên xuống lệch nhịp 3f từ mờ sang rõ + trồi lên, biểu đồ cột lệch nhịp 1.5f mọc từ đường đáy — khép kín tức là "vẽ xong", nội dung theo sau "tô màu"
- Cách dùng thứ hai: 74–92f vẽ cho từ trọng điểm "100%" một nét gạch chân bút dạ đỏ son (đường vẽ tay hơi cong, đầu bút đi theo), vẽ xong thì giữ lại

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Tốc độ vẽ viền | cả vòng 40f (10→50f, inOut cubic khởi và thu có nhịp thở) | <28f không đọc ra "đang vẽ", >60f đọc là đang tải |
| Đường chính / đầu bút | đường chính 6px; đầu bút ba đoạn mảnh dần dày nhất 9.6px, mũi bút r 7.5 | Đầu bút ≤ độ dày đường chính thì biến mất trong đường chính |
| Nháy khép | 2f xung đen + đậm lên 11px, 6f rơi xuống | Không có cú này, "vẽ xong" không có dấu chấm câu |
| Kích thước chủ thể | 1120×660, bo góc 28 (rx của nét viền cùng giá trị) | Chủ thể chiếm ~58% bề rộng khung, vẽ một vòng mới có trọng lượng "vẽ một vật lớn"; rx của nét viền phải bằng bo góc của thẻ |
| Bản gạch chân | 18f out cubic mọc một chiều, đỏ son 12px, đường có độ cong tay ±5px, vẽ xong thì giữ lại | Dùng cho từ trọng điểm đơn lẻ; một màn hình ≥2 nét sẽ đọc là đường trang trí |
| Kết | sau khi trao gậy xong hold 40f (92→132f), chỉ để lại đẩy gần cực chậm 0.9% | R1 |

## Lỗi đã gặp
- demo được chỉnh trên thẻ báo cáo render tự dựng của brand mẫu (look giấy mực paper, "Cuts on the beat / 100%" + cột năng lượng từng cảnh quay + chữ ký wordmark logo) — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Cùng họ loại trừ nhau với kiểu B của wall-reveal-moves (vẽ nét bản thiết kế cả trang): cùng một video chọn một trong hai,
  dùng cả hai thì đọc là báo cảnh lặp
- Đường vẽ viền phải khớp với đường viền thật của phần tử (bo góc rx giống nhau) — đường vẽ bo 14px,
  phần tử bo 8px thì khoảnh khắc trao gậy sẽ lệch dáng lộ ngay
- Trên tư liệu thật, nội dung hiện dần đừng đi trước lúc khép kín: đường chưa vẽ xong mà nội dung đã ra thì quan hệ nhân quả của
 "vẽ" bị đứt
- Một lần điểm tên chỉ vẽ một chủ thể; nhiều phần tử cùng màn hình xếp hàng vẽ từng vòng sẽ đọc là hoạt hình đang tải

## Mã tham khảo
demos/ui-entrance/draw-svg-trace/
(DrawSvgTrace.tsx)
