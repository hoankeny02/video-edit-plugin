---
name: timeline-travel
Mô tả: Trục thời gian dịch ngang: ống kính tăng tốc lướt qua các vạch phiên bản dọc trục vạch ngang, qua mỗi ô thì thẻ bật đứng dừng ngắn, vạch cuối phanh gấp đẩy gần
Dùng cho: Đoạn changelog/cột mốc/lịch sử phát triển (một cách quay khác của "chúng tôi luôn luôn ra hàng"); phân công với scroll-brake-moves: thẻ kia là danh sách dọc phanh gấp, thẻ này là du hành thời gian ngang
Thời lượng: 4–5s
Năng lượng: khá cao (cảnh quay kiểu nhịp tăng tốc→phanh gấp)
Nhãn: camera
---

## Ý đồ
Quay lịch sử phiên bản của sản phẩm thành một chuyến du hành dọc trục thời gian (tiền lệ phần mở đầu "Counter-Terrorism Kingdom"):
ống kính dịch ngang đổi tốc ba đoạn: khởi động chậm→nước rút→phanh gấp, vạch v1.0/v2.0/v3.0 lần lượt lướt qua,
mỗi qua một ô thì thẻ tương ứng bật đứng lên từ vạch bằng spring: lịch sử loé qua ngoài cửa sổ,
phanh gấp dừng ở "hôm nay" và đẩy gần. Bản thân tốc độ nói "phát triển nhanh", phanh gấp nói "hiện tại quan trọng nhất".

## Các pha chuyển động
| Pha | Đoạn frame tham khảo | Nội dung |
|------|------|------|
| 1 Đứng yên | f0–12 | Trục trống + vạch đầu cố định |
| 2 Tăng tốc lướt qua | ~f12–100 | Lớp thế giới translateX easing phân đoạn: khởi động chậm→nước rút→12% cuối phanh gấp |
| 3 Bật thẻ | trong lúc lướt qua | 6f trước khi máy quay quét qua vạch thì thẻ bắt đầu bật (spring damping ~11 vượt đích rõ rệt), lấy mép dưới làm trục scaleY dựng đứng |
| 4 Dừng gấp đẩy gần | 10f từ frame dừng gấp | scale 1→1.28 đẩy gần vạch cuối (out cubic), nối tiếp đứng yên ≥30f |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Đường cong đổi tốc | điểm ngắt đầu vào [0,0.15,0.88,1]→đầu ra [0,0.055,0.9,1] | Đoạn giữa không đủ nhanh thì không có "cảm giác du hành"; cả đoạn tốc độ đều là PPT rẻ tiền |
| Thời điểm bật đứng | 6f trước khi máy quay tới vạch bắt đầu bật, tra ngược từ camXAt | Tới rồi mới bật thì người xem đã lỡ; sớm quá đọc thành báo trước |
| Mật độ vạch | 3–5 vạch chính + vài chấm vạch phụ | Chấm vạch phụ là vật tham chiếu cho cảm giác tốc độ, xoá đi thì không cảm nhận được nhanh |
| Dừng gấp đẩy gần | 1→1.28 / 10f | Không đẩy gần thì dừng gấp chỉ là "dừng rồi", đẩy gần mới là "tới rồi" |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Khi nước rút đoạn giữa nhanh đến mức thẻ nhoè thì có thể chồng CameraMotionBlur (chỉ bọc đoạn nhanh, tiền lệ vòng #8)
- Ngân sách đứng yên sau dừng gấp phải đặt trước: bản đầu của demo đứng yên chỉ 25f không đạt, dời frame dừng gấp lên sớm mới đủ
  : khi sắp xếp timeline thì chừa ≥30f cho đoạn cuối trước rồi mới tính ngược hành trình
- Mỗi thẻ bật đứng là một vị trí thông tin: thực chiến đặt ảnh chụp điểm nhấn phiên bản thật/một câu,
  tốc độ lướt qua phải đảm bảo ít nhất hai thẻ cuối đọc được (cùng nguồn gốc Q6)
- Âm thanh: mỗi lần bật đứng một tiếng chấm nhẹ, dừng gấp một tiếng impact (cùng nguồn gốc S2)

## Mã tham khảo
demos/data/timeline-travel/
(TimelineTravel.tsx)
