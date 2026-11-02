---
name: transition-travel
Mô tả: Chuyển cảnh kiểu xuyên qua — xuyên khoang chữ: nét chữ của tít chương khổng lồ chính là một cửa sổ, máy quay chui vào nét chữ để hoàn tất đổi cảnh
Dùng cho: Đường nối mà hai cảnh trước sau có quan hệ không gian cấp "phần tử/vật chứa" (thẻ kỹ thuật, dùng bổ sung với ba kiểu shot-transitions)
Thời lượng: n/a (thẻ kỹ thuật; demo 150f, đoạn đẩy chính 52f, hold trước sau tính riêng, số khung trích từ ngân sách cảnh liền kề)
Năng lượng: n/a (thẻ kỹ thuật, không chiếm vị trí năng lượng)
Nhãn: camera
---

## Ý đồ
Ba kiểu shot-transitions là loại "giao gậy" — cảnh trước kết, cảnh sau vào, đường nối dựa vào trắng loé/khung mờ/
cửa sổ che khoảnh khắc đổi trang. Thẻ này là loại "xuyên qua" — hậu cảnh tồn tại trong hình tiền cảnh
như một phần tử thật (lỗ trong nét chữ), máy quay một chuyển động không gian liên tục chui vào,
người xem từ đầu đến cuối đi theo cùng một vật thể, không có khoảnh khắc giao gậy. Tiêu chí chọn: hậu cảnh có thể "có mặt sẵn" trong tiền cảnh
→ xuyên qua; hai cảnh chỉ là quan hệ trước sau, không lồng không gian → giao gậy. Ngữ nghĩa của xuyên khoang chữ là
"tít chính là cánh cửa" (thẻ chữ chương và chuyển cảnh hai trong một).

## Bảng chọn kiểu

| Kiểu | Cách làm | Đường nối dùng cho |
|----|------|----------|
| A xuyên khoang chữ letterform-zoom | Nét chữ của tít khổng lồ (SVG mask khoét lỗ) để lộ trang mới, đẩy theo hàm mũ xuyên qua lỗ, lỗ choán kín khoảnh khắc đó thì tiếp quản, nét còn sót quăng ra ngoài khung | Tít chương→nội dung chính; kiểu năng lượng cao thay cho thẻ chữ chương paper-title-card |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A xuyên khoang đẩy chính | Tấm che SVG mask (nền trắng+chữ đen độ đậm 900) khoét lỗ, transform-origin nhắm vào tâm nét chữ (lỗ) — neo trong khoang chữ mà đẩy đến cùng thì choán kín là tấm che chứ không phải lỗ (demo: «EDITS» 560px nét dọc của chữ I tâm 973,515, nét dọc 107px×30 > bề rộng khung; khi chọn từ thì để nét dọc chữ I rơi gần đường giữa khung, lỗ mới nở từ chính giữa); scale=30^u, u 52f bezier(0.6,0,0.85,0.5) khởi chậm thu dốc, trước đẩy 26–34f hút ngược 2% chuẩn bị | ZOOM_MAX chọn theo "lỗ choán kín khung hình", nét càng mảnh bội số càng lớn; đoạn khởi chậm để cho người xem nhìn rõ "trong lỗ có thứ gì đó" |
| A trong lỗ có thứ | Tấm che tối, trong lỗ sáng: tấm che đen ấm vs trang phát hành brand mẫu gradient vàng nóng chảy, thẻ trong lỗ cũng làm mặt sáng (trắng sữa mờ); viền cam mờ quanh mép chữ chỉ vẽ trong vùng tấm che (ánh sáng rò ra từ trong lỗ) + viền cắt trắng ấm 1.5px | Trong lỗ có mảng tối thì mấy chữ cái đó đọc thành "chữ đặc", hồi hộp của việc xuyên lỗ mất |
| A trong lỗ chỉ cho sáng không cho chữ | Khi thẻ chữ hold, lớp chữ/thẻ của trang ẩn hoàn toàn, trong lỗ chỉ lộ gradient ấm + dạng ánh sáng mềm (chỗ thẻ một cụm sáng trắng sữa, chỗ tít một vệt đỏ sẫm); giữa đoạn đẩy chính 64–90f lớp nội dung từ mất nét 18px hiện dần hợp nét (EASE.out), lúc tiếp quản đã rõ | Khi trong lỗ đọc được tít của trang thì hai lớp chữ đọc được tranh nhau, chữ tít đọc thành "lộn xộn" chứ không phải một khoét rỗng sạch |
| A rút lui và vệt kéo | scale∈[14,26] tấm che opacity 1→0; u>0.35 bắt đầu mờ mong đợi 0→20px (chia cho scale rồi ghi vào blur) + bốn lớp bóng tàn tấm che nửa trong suốt sớm hơn 0.8–3.2 khung chồng thành vệt kéo zoom xuyên tâm; khoảnh khắc tiếp quản brightness của trang +12% loé rồi rơi lại | blur không chia scale sẽ bị phóng thành bức tường nhoè; chỉ dùng hai lớp bóng tàn đọc thành mảng màu nửa trong suốt mép cứng, bốn lớp mới nối thành vệt kéo |
| A parallax hậu cảnh | Trang chỉ đẩy 1→1.08 (thời kỳ đẩy chính 0.7·u, sau tiếp quản quint-out bù đủ, tốc độ liên tục ở chỗ giao) + 0–100f trôi trái 28px; sau tiếp quản đếm cảnh quay trên thẻ render 0→12, thanh thời lượng lệch nhịp đầy, nhãn DONE bật ra | Hậu cảnh không động thì trong lỗ là tấm ảnh chết; hậu cảnh đẩy quá nhiều sẽ cùng tốc độ với tấm che, chiều sâu biến mất |

## Lỗi đã gặp
- Điểm neo đẩy phải đo theo khung render thực (toạ độ nét dọc của demo là đo từ khung tĩnh), đổi font/đổi từ/trình render giãn chữ
  khác nhau đều sẽ trôi — render xong xem hướng đẩy, lỗ không ở giữa thì chỉnh nhẹ origin, đừng tin số tính tay theo giá trị em của bề rộng chữ;
  nét neo cách đường giữa khung quá xa (như chữ I của «FILM» ở x≈726) thì lỗ nở lệch một bên, bên kia tấm che mãi chưa rút, đổi từ cho nét dọc ở giữa
- Khi trang hậu cảnh đẩy tới 1.08 bốn phía sẽ bị cắt 4%: lề an toàn của dàn trang phải chừa theo "sau khi đẩy xong" (demo trái phải 200/230, trên 122)
- Xuyên khoang chữ với ba kiểu giao gậy không chồng trên cùng một đường nối, một đường nối một kiểu; kiểu xuyên qua đã tự mang năng lượng cao,
  bọc thêm trắng loé/rung màn đọc thành lộ tẩy (quy tắc giống shot-transitions)

## Mã tham khảo
demos/transition/transition-travel/
(LetterformZoom.tsx)
