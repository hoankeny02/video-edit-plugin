---
name: terminal-3d
Mô tả: Ba cửa sổ terminal rải trong không gian 3D, camera bay giữa các cửa sổ, giữa đường kéo xa theo sin, mỗi đến một cửa sổ máy đánh chữ gõ lệnh, kết quả trượt ra từng dòng — dòng chảy tự sự không gian của việc thực thi lệnh
Dùng cho: Trình diễn CLI/quy trình làm việc của sản phẩm cho nhà phát triển: quay "lệnh ba bước" thành hành trình không gian ba trạm
Thời lượng: khoảng 8.2s (246f@30fps; ba trạm mỗi trạm dừng khoảng 2–3s + hai đoạn bay 30f)
Năng lượng: trung bình (bay cho động cảm, đánh chữ cho nhịp, tổng thể là tự sự kỹ thuật điềm tĩnh; kết ở một điểm sáng ● READY)
---

## Ý đồ
Đầu ra terminal bẩm sinh là ngôn ngữ phản điện ảnh "cuộn phẳng", thẻ này không gian hoá nó: mỗi lệnh chiếm một cửa sổ thực thể trong không gian, camera như xuyên qua phòng máy lần lượt viếng từng cửa sổ. Kéo xa giữa đường bay cho người xem thoáng thấy "còn nhiều cửa sổ hơn" — cảm giác toàn cảnh của quy trình làm việc.

## Cốt lõi chuyển động
- Ba cửa sổ mỗi cửa sổ giữ một pose (x/y/z/ry, px toạ độ thế giới), camera đi **biến đổi nghịch đảo**: `translateZ(-pull) rotateX(tilt) rotateY(view−ry) translate3d(-x,-y,-z)` — viết bảng tư thế cửa sổ là có đường đi camera; mỗi trạm chừa góc nhìn nghiêng 8–10° (bảng VIEW), khi chốt cửa sổ không hoàn toàn đối diện, đọc rõ mà có thể tích
- Cửa sổ bố cục theo kích thước màn hình thật (1180×620, lệnh 52px / đầu ra 38px đơn cách), khi camera chốt raster hoá 1:1 — không dựa vào phóng lớp ngoài, chữ không nhoè (Q2)
- Hai đoạn bay mỗi đoạn 30f (swift in-out bất đối xứng), giữa đường mô gồ kéo xa `sin(π·u^0.85)×1250px` — tại đỉnh khung hình co về ~0.6, ba cửa sổ cùng khung, "thoáng thấy toàn cảnh"; theo tốc độ màn hình của camera thêm blur định hướng ngang (chỉ có hiệu lực ở đoạn bay)
- Độ sâu trường ảnh: mỗi cửa sổ tính focus theo khoảng cách tới trạm hiện tại → `blur 0–3px + brightness 0.62–1 + opacity 0.72–1`; khi kéo xa độ sâu trường ảnh nói chung sâu hơn (lượng mất nét thu hẹp theo pull), trong toàn cảnh ba cửa sổ đều nhận ra là terminal
- Neo không gian: mặt đất là lưới phối cảnh SVG vẽ từng đường theo công thức chiếu hoàn toàn đồng cấu với world (độ rộng đường hằng định không chớp); sau cửa sổ tiêu điểm một cụm đèn nền, dưới chân một vũng phản quang màu nhấn (đều chiếu xuống màn hình theo tâm cửa sổ); sau mỗi cửa sổ dựng một số bước viền 560px, lúc bay tạo parallax với cửa sổ
- Ba yếu tố của máy đánh chữ: lệnh từng ký tự (mỗi chữ 0.75–1.65f rung xác định, khoảng trắng dừng thêm 0.6f), con trỏ khối sát đuôi chữ (đang gõ sáng liên tục / gõ xong 8f nửa chu kỳ chớp), gõ xong dừng 2f rồi mới Enter; đầu ra là in nhanh kiểu terminal (mỗi dòng 6f snappy fade vào + dịch trái 10px thu lại, khoảng cách dòng 4f), ô trạng thái trước hết xoay braille cúc nhỏ ~6f rồi chốt thành ✓
- Điểm bắt đầu gõ TYPE_AT `[8, 94, 184]` đều sau khi đến trạm — đang bay không gõ chữ, sự chú ý không bị chia; sáng toả duy nhất của cả video dành cho tên thành phẩm ● READY của cửa sổ thứ ba (Q4)

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Mô gồ kéo xa | sin(π·u^0.85)×1250px | Cắt đi thì bay là "tịnh tiến" không có "cất hạ cánh"; <800 khi bay chỉ thấy hai cửa sổ, cảm giác toàn cảnh mất |
| Bay/dừng | Bay 30f, trong trạm ~60–90f | Thời gian dừng phải chứa được gõ chữ ~20f + đầu ra ~20f + giây đọc ≥14f |
| Góc nhìn nghiêng | 8–10° (bảng VIEW) | 0° thoái hoá thành ảnh chụp màn hình phẳng; >18° chữ đơn cách bị phối cảnh ép dẹt đọc không rõ (Q6) |
| Độ sâu trường ảnh | blur ≤3px, khi kéo xa ×(1−0.45) | Mất nét quá nặng thì suốt lúc bay một mảng nhoè, quan hệ không gian đọc không ra |
| Nhịp gõ chữ | 0.75–1.65f/chữ + khoảng trắng +0.6f | Đều từng chữ đọc thành máy phát lại; >2.5f/chữ người xem chờ sốt ruột |
| In đầu ra | 6f snappy, khoảng cách dòng 4f | Terminal là "nhả" ra, trượt vào chậm (>12f) đọc thành PPT |
| Tư thế cửa sổ | Khoảng cách x ~1500px, z −220~+260, ry ±14–28° | Chênh góc và so le trước sau là nguồn của "cảm giác rải không gian"; toàn bộ hướng chính diện sẽ thoái hoá thành băng chuyền phẳng |

## Lỗi đã gặp
- Camera thực hiện bằng biến đổi nghịch đảo, **transform cửa sổ, transform world, project() của mặt đất/đèn nền ba chỗ phải đồng cấu** — đổi tư thế chỉ sửa dữ liệu POSES / VIEW, đổi chuỗi camera thì ba chỗ cùng đổi, nếu không lưới mặt đất và cửa sổ sẽ "trượt"
- Văn bản lệnh/đầu ra là quy trình ra video minh hoạ của brand mẫu (lệnh minh hoạ init / render / export: dựng storyboard → render → mix và xuất), khi đổi sang lệnh thật của dự án giữ cấu trúc thông tin "lệnh ngắn, đầu ra 3–5 dòng"
- Con trỏ chớp theo khung lấy modulo (nửa chu kỳ 8f), đổi thời lượng không ảnh hưởng; tương phản "gõ chữ sáng liên tục, chờ chớp chậm" phải giữ
- Dòng READY của cửa sổ thứ ba bật ra ở ~220f, sau đó ít nhất chừa ~24f hold, nếu không khung cuối không có chốt
- Con trỏ phải sát ký tự đã gõ: ký tự chưa gõ đừng dùng opacity 0 giữ chỗ (sẽ đẩy con trỏ treo ở chỗ trống cuối dòng)
- SpeedBlur cả chồng là filter SVG toàn màn hình, chỉ bật khi tốc độ >0 ở đoạn bay; đoạn tĩnh chi phí không, đừng đổi thành thường trực

## Mã tham khảo
demos/camera/terminal-3d/
(Terminal3D.tsx)
