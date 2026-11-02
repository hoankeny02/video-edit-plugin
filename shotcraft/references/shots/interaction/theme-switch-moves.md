---
name: theme-switch-moves
Mô tả: Hai kiểu chuyển chủ đề — theme-sweep quét xéo toàn khung (nơi đường biên quét qua thì đổi giao diện tại chỗ) và palette-ripple kiểu kết hợp (bảng ⌘K co thành chấm, gợn sóng từ chấm lan ra đổi giao diện)
Dùng cho: Đoạn tự sự về chế độ tối/tính năng chủ đề; cùng một UI "đổi màu ngay trước mắt bạn" chứ không phải chuyển sang cảnh mới
Thời lượng: A 140f (4.7s) / B 156f (5.2s)
Năng lượng: A trung bình / B khá cao (kiểu kết hợp có chuỗi nhân quả đầy đủ)
---

## Ý đồ
Hai cách quay chuyển đổi sáng/tối. A (quen dùng ở Notion/Figma/Linear): dải biên xéo 15°
có đường sáng quét qua toàn khung hình (demo quét từ phía bên phải nơi có công tắc sang bên trái), nơi biên đi qua màu sáng **đổi tại chỗ** thành màu tối, cùng bố cục
hai chủ đề cùng tồn tại một thoáng — khán giả thấy là "cùng một UI đổi giao diện", không phải chuyển cảnh.
B (biến thể kết hợp): bảng ⌘K nhập "dark" enter, bảng co thành một điểm sáng,
gợn sóng tối **từ điểm đó** lan ra quét qua toàn UI — chuỗi nhân quả "lệnh gây ra đổi giao diện" đầy đủ đọc được.
Điểm sống còn của kiểu kết hợp: tâm gợn sóng phải là điểm co của bảng, frame bắt đầu phải là frame co xong.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A theme-sweep-toggle | Cận cảnh công tắc ngày đêm ở thanh trên (zoom 2.0): con trỏ bấm xuống, núm lò xo gạt sang mặt trăng (mặt trời thu tia, mọc lưỡi liềm) → thế giới tối clip-path polygon cạnh xéo 15° quét từ phía công tắc (64f, bezier(.3,0,.35,1)), đồng thời camera 30f kéo ra toàn cảnh; đường biên = đường phân chia sáng tối: lõi đường trắng nóng + dải hoàng hôn cam hoàng hôn rộng theo tốc độ ở phía sáng + vầng xanh lạnh ở phía đêm; quét xong "bật đèn" (viên thuốc hôm nay / đường lúc này / viền sáng khung cửa sổ lần lượt sáng) để chốt hạ | Trình bày trực tiếp tính năng chủ đề |
| B palette-theme-ripple | Bảng lò xo rơi xuống → nhập từng chữ theo nhịp tay người → enter bảng co kiểu tắt CRT (trước ép dọc thành đường sáng, rồi co ngang thành điểm sáng) + điểm sáng và dư huy ngang đóng đinh 5f → bán kính clip tròn 6→1260px ease-out mạnh lan ra, vòng trắng nóng 3px + vầng ngoài san hô / vầng trong trắng + vòng vọng muộn 4f, bản tối 1.035→1 chốt hạ, camera thuận đà thở ra lùi lại | Đoạn nổi bật liên động bảng lệnh+chủ đề |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Làm bản tối | ánh xạ thủ công bảng màu từng khóa (bg/card/border mỗi cái định giá trị tối riêng) | bản tối do bộ lọc đảo ra là sai (hình ảnh/avatar đảo hết) |
| A quét quá cạnh xéo | đường xéo mở rộng ra 400px ngoài tọa độ thế giới để tính đa giác, điểm cuối vượt qua góc trái dưới | không quét quá thì góc còn sót tam giác sáng |
| A nhân quả | điểm bắt đầu quét sát công tắc, sau khi bấm ~6f biên đã quét qua công tắc; camera từ cận cảnh công tắc kéo ra | biên từ xa xuất hiện hoặc muộn hơn 10f trở lên, không đọc ra "là công tắc này gây ra" |
| A frame poster | camera toàn cảnh vào vị trí (40f) sớm hơn đường phân chia sáng tối qua đường giữa (~44–50f) | kéo ra quá muộn → toàn cảnh không thấy ngày đêm cùng màn, thủ pháp chỉ còn cận cảnh |
| A chốt hạ | quét xong thì ánh sáng chỉ có ban đêm lần lượt sáng (viên thuốc hôm nay / đường lúc này / viền sáng khung cửa sổ) | có ngữ nghĩa hơn scale 0.99; đừng chồng thêm chớp trắng toàn màn |
| B đóng đinh nhân quả | điểm sáng treo 5f tại điểm co (+ dư huy ngang), tâm gợn sóng = tọa độ điểm đó, frame bắt đầu = frame kết thúc của điểm sáng | tâm lệch/lệch frame thì đứt nhân quả "lệnh→đổi giao diện" (điểm sống còn của kiểu kết hợp) |
| B bán kính gợn sóng | giá trị cuối ≈ khoảng cách từ tâm đến góc xa nhất × 1.1 (demo 1260px) | giá trị cuối quá lớn (như 2000+) thì đoạn đầu đường cong vụt qua, không đọc ra hình tròn |
| B lớp sáng | quét xong thì gỡ có điều kiện | tiền đề của đứng yên thật |

## Lỗi đã gặp
- Demo được chỉnh trên UI của brand mẫu thiết kế riêng cho cảnh (A lịch sản xuất tuần phát hành / B thư viện clip mẫu) — tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến,
  lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Hai bản bố cục phải khớp từng pixel — bố cục có lệch thì đọc thành "chuyển sang trang khác",
  thủ pháp mất hiệu lực
- Thực chiến với trang thật: bản sáng tối chụp màn hình thật riêng (Q1), không làm tối giả bằng bộ lọc
- Một video chuyển chủ đề ≤1 lần: đây là tự sự tính năng chứ không phải chuyển cảnh, chuyển lặp đi lặp lại đọc thành sự cố demo
- Âm thanh: A quét một tiếng whoosh dài; B enter một tiếng xác nhận + gợn sóng lan ra nối whoosh
  (S4 ưu tiên foley)

## Mã tham khảo
demos/interaction/theme-switch-moves/
(PaletteThemeRipple.tsx / ThemeSweepToggle.tsx)
