---
name: depth-layer-moves
Mô tả: Chuyển động máy quay phân lớp chiều sâu — ray parallax nhiều lớp: 3 lớp gradient tốc độ trượt ngang ra chiều sâu, khi ray chốt thì nhân vật chính nổi lên
Dùng cho: Đoạn muốn ảnh chụp phẳng "có độ dày": bộ thẻ / danh sách / cả trang tham quan ngang
Thời lượng: 4–5.5s liên tục (demo 165f)
Năng lượng: trung bình (loại chất cảm)
---

## Ý đồ
Trượt cả trang là "xem trang", phân lớp chiều sâu là "ở trong không gian của trang". Ray parallax
thêm chiều sâu cho trượt ngang (nguyên lý máy quay đa mặt phẳng của Disney, cùng chất cảm với video Linear).

## Cốt lõi chuyển động
- **Ray parallax (3 lớp + lớp chữ 0x)**: cùng một dịch chuyển drive nhân hệ số từng lớp — viễn cảnh cả trang (0.35x + phóng lớn thêm một bậc + blur 5px +
  giảm bão hoà 0.7 + sương mỏng không khí cùng màu đậm trên nhạt dưới, lùi thành môi trường), trung cảnh bộ thẻ thật (0.7x, lớp đọc chính, không blur, hai lớp bóng mềm rơi trên
  "mặt bàn"), cận cảnh khối nổi (1.4x + blur 7px + bóng rơi sâu xa + vệt kéo ngang theo tốc độ, lướt qua máy quay). demo (MultiplaneReal) dùng
  be ấm sand: cận cảnh là 5 viên nhãn phóng to màu đất nung / mực (lấy từ nhãn thật trên thẻ), trên khung ghim thêm một lớp tít đứng yên
  (0x: tít nhỏ logo + wordmark brand mẫu, "Your page, in depth." 120px) — chữ không động, thế giới động, parallax lại dễ đọc hơn
- Ray có điểm cuối: tổng drive tính ngược theo "khi trung cảnh chốt card4 vừa đúng giữa màn hình", in-out bất đối xứng (bezier 0.45,0,0.18,1) 130f;
  sau khi chốt nhân vật chính nổi lên (elevation 6→26, 1.035x, muộn hơn hội tụ vị trí ~8f) + viền đất nung + nhãn góc «In focus», khung cuối là poster;
  toạ độ thế giới của viên nhãn cận cảnh sắp xếp theo "khi chốt chỉ còn hai viên đè dưới mép khung"
- Không tách dàn trang trang thật: cả trang làm thành một khối thành lớp, phần tử độc lập dùng lát cắt dựng lớp riêng — quan hệ giữa các lớp là "độ sâu trường ảnh", không phải "trang bị xé ra"

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Hệ số lớp parallax | 0.35 / 0.7 / 1.4 (+ lớp chữ 0x) | Gradient ≥2 lần giữa các lớp mới phân biệt được; số lớp ≤4 chống quá tải |
| Neo tầng lớp | blur tiền hậu cảnh + giảm bão hoà nền + sương mỏng không khí | Không có neo blur/bão hoà thì đọc thành "miếng dán bay lung tung" |
| Điểm cuối ray | drive tính ngược để nhân vật chính ở giữa | Trượt ngang đều không điểm cuối đọc thành screensaver; chốt xong cho nhân vật chính một nhịp nổi lên |

## Lỗi đã gặp
- Lớp đọc chính phải texture độ nét cao và không blur — người xem đang đọc nó
- `filter: blur()` thời gian thực toàn lớp toàn màn hình thay đổi mỗi khung rất đắt (đo thực tế có thể chênh thời lượng render 3 lần trở lên): gắn blur lên phần tử nhỏ trong lớp, đừng gắn lên container lớp phủ kín khung hình
- Tổ hợp parallax với PageCam rot 3D (parallax quay chéo) chưa được kiểm chứng, thực chiến render still trước để xác nhận
- Thông số chỉnh bằng tư liệu giữ chỗ rồi chuyển chính thức, chưa phải bản chốt thực chiến, sau lần thực chiến đầu phải kiểm lại

## Mã tham khảo
demos/camera/depth-layer-moves/
(MultiplaneReal.tsx)
