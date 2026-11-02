---
name: crane-rise-reveal
Mô tả: Cần cẩu kéo lên để hé lộ — mở đầu áp sát cận cảnh một dòng dữ liệu, camera giảm tốc nâng dọc trục Y rồi lùi ra, từng dòng ùa vào cho đến khi cả dashboard phủ kín khung hình
Dùng cho: Mở đầu định cảnh kiểu "từ chi tiết đến toàn cục"; ngược chiều với drone-dive-landing (toàn cục → lao xuống một điểm)
Thời lượng: 5.5s (165f: hold cận cảnh 24f + kéo lên 102f + vào vị trí/dư âm/đứng yên 39f)
Năng lượng: khá cao (chuyển động một chiều liên tục, không có nhịp va đập)
Nhãn: camera, data
---

## Ý đồ
Thư viện đã có drone-dive-landing cho phần mở đầu định cảnh — từ góc nhìn thượng đế lao vào cận cảnh hero,
"toàn cục→tiêu điểm". Thẻ này là ảnh phản chiếu của nó: "tiêu điểm→toàn cục" — trước hết áp sát một dòng dữ liệu thật
để khán giả nhìn rõ "đây là cái gì", rồi cần cẩu kéo lên lùi ra, từng hàng nội dung ùa vào khung,
cuối cùng cả sản phẩm phủ kín — "dòng bạn vừa thấy chỉ là một ô trên cả bức tường này".
Hợp với phần mở đầu lấy quy mô sản phẩm/độ phong phú nội dung làm điểm bán; hai thẻ trong cùng video chỉ dùng một hướng.

## Cốt lõi chuyển động
- transform-origin cố định ở góc trên trái, công thức liên động `translate = tâm màn hình − điểm ngắm×scale`;
  điểm ngắm đi từ (đoạn trái của dòng đang bám)→(tâm trang) và scale 3.0→1.0 **dùng chung một
  tiến độ easing bất đối xứng bezier(0.2,0,0.25,1)** — một p = một chiếc camera thực hiện một lần cơ động (cùng tiền lệ kiểu C)
- Đường cong giảm tốc (nhanh trước chậm sau) là cảm giác của "cần cẩu": lúc khởi đầu có lực, gần đỉnh dừng êm; tốc độ khởi đầu bằng 0, đạt đỉnh ở 19%
  (≈2.3× tốc độ trung bình), không nhảy vọt từ hold lên tốc độ cao nhất; trong hold camera "hít một hơi" đẩy gần thêm 1.5% làm động tác chuẩn bị
- Lấy nét: lúc hold cận cảnh chỉ có dòng đang bám là nét thật (nền xanh coban + chấm bám thở ở đầu dòng), các dòng còn lại bị ép xuống 38%,
  sau khi nhấc lên ~26f thì trở lại đầy đủ — để khán giả nhìn rõ "cảnh quay này" trước rồi mới thấy tất cả
- Quét sáng từng dòng: khi mép trên vùng nhìn thấy của camera `visTop = fy − 540/s` lần đầu vượt qua mép trên của một dòng,
  dòng đó có một vệt sáng màu nhấn quét từ đầu dòng đến cuối dòng (3f lên, sau 6f thì 18f xuống, kèm viền màu nhấn 1px) —
  đây là nguồn gốc khiến cảnh "ùa vào" đọc được; frame kích hoạt giải ra từng frame, đồng bộ nghiêm ngặt với chuyển động máy
- Cảm giác khối lượng: KPI đầu trang (số frame render hôm nay) đếm từ 0 lên 48,210 cùng lúc kéo lên (expo-out, kết thúc cùng frame với chuyển động máy), bóng cửa sổ khi mở rộng
  nâng từ sát lên độ cao lơ lửng, lưới chấm của sân khấu trôi chậm với thị sai 0.35 — cuối cùng cửa sổ được đọc như một vật thật trên sân khấu
- Dư âm: sau khi vào vị trí, viên thuốc trạng thái của dòng đang bám lật từ «Rendering» sang «Rendered» (spring damping 16 + dấu tick vẽ nét + thanh tiến độ đầy nốt),
  là sự kiện nhỏ duy nhất trong đoạn hold
- Trên nền trắng "làm sáng" không nhìn thấy, **làm đậm/đổ màu mới cảm nhận được** (tiền lệ: brightness làm sáng trên thẻ trắng coi như không làm)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Cận cảnh khởi đầu | scale 3.0, ngắm đoạn trái của dòng đang bám (số cảnh / chữ lớn 63px của chuyển cảnh; mép dưới khung dừng phía trên đáy cửa sổ, không lộ ra ngoài cửa sổ) | hold ≥20f để "đây là một dòng dữ liệu" đọc được rồi mới cất cánh |
| Kéo lên | 102f bezier(0.2,0,0.25,1), scale 3.0→1.0 | nhanh hơn 80f thì vệt quét sáng không theo kịp; chậm hơn 130f thì đoạn giữa lề mề |
| Lấy nét | dòng không bám 38% → 100%, 26f sau khi nhấc lên | không làm tối thì mọi dòng trong cận cảnh ngang quyền, khán giả không biết nhìn dòng nào |
| Quét sáng dòng | kích hoạt khi vượt mép, màu nhấn quét từ đầu dòng + viền mảnh, ~24f | quét sáng không theo kịp camera (kích hoạt theo khoảng cách cố định) là lộ ngay |
| Kết thúc | sau khi phủ kín không đẩy thêm, dùng lật trạng thái giữ cho hold sống động, đứng yên ≥30f | R1; frame phủ kín chính là bố cục chuẩn |

## Lỗi đã gặp
- Demo được chỉnh trên cửa sổ sản phẩm dựng tay với dữ liệu hư cấu (hàng đợi render của brand mẫu) —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Cận cảnh khởi đầu = một dòng nội dung bị phóng 3.2 lần để nhìn chằm chằm, tư liệu thật phải qua
  kỹ thuật rasterize độ phân giải cao của chuẩn thẩm mỹ Q2, ảnh chụp độ phân giải thấp mở đầu là mờ ngay
- Đoạn kéo lên nhanh có thể bọc CameraMotionBlur (tham số xem dòng motion blur của deck-deal-flyin),
  nhưng chỉ bọc nửa đầu đoạn nhanh — bọc đoạn chậm gần đỉnh sẽ làm mềm chữ (tiền lệ vòng #8);
  lớp phủ quét sáng bán trong suốt đừng đặt trong CameraMotionBlur (lấy mẫu nhiều lần chồng lên gây nhiễu sọc dọc), để thành một lớp riêng cùng camera
- Không dùng chung video với drone-dive-landing (một lên một xuống là ảnh phản chiếu, khán giả đọc thành cùng một chiêu);
  tilt-reveal gần nghĩa nhất với crane chưa vào thư viện, đừng gọi lẫn

## Mã tham khảo
demos/opening/crane-rise-reveal/
(CraneRiseReveal.tsx)
