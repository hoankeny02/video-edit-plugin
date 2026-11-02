---
name: fracture
Mô tả: Các ô 5×5 từ trạng thái mảnh vỡ 3D tụ lại thành cả tấm poster theo gợn sóng từ tâm ra từng vòng, dừng một nhịp sáng chữ, rồi toàn bộ mảnh quay tăng tốc bay ra khỏi khung, hướng ra xa tâm
Dùng cho: Cảnh mở đầu "từ hỗn loạn thành hình" để hé lộ thương hiệu/poster; chiếu ngược hoặc chỉ lấy nửa sau có thể làm chuyển cảnh cứng
Thời lượng: khoảng 5.2s (156f@30fps; tụ lại 0–2.6s · hold 1s · bay tán 1.5s)
Năng lượng: cao (hai đầu mạnh, giữa đứng yên, hợp để đè beat mạnh của BGM ở lúc mở và lúc đóng)
---

## Ý đồ
Quay "sản phẩm thành hình" thành một sự kiện vật lý: các mảnh từ không gian ba chiều mỗi mảnh vừa xoay vừa bay về chỗ cũ, khán giả nhìn một khung hình hoàn chỉnh mọc ra từ hỗn loạn; hold để đọc chữ rồi cả tấm nổ tung ra khỏi khung, trao sự chú ý gọn gàng cho cảnh sau. Vào và ra đối xứng, một tư liệu dùng được cả xuôi lẫn ngược.

## Cốt lõi chuyển động
- 25 ô mỗi ô giữ một tư thế ban đầu giả ngẫu nhiên có tính xác định: dịch chuyển ±450/±300/±490px (x/y/z) + xoay ba trục ±180°, sinh bởi `rand(seed)`, render tái lập được
- Vào cảnh theo gợn sóng stagger khoảng cách Manhattan: `delay = (|r-2|+|c-2|) * 0.045`, tâm vào chỗ trước, bốn góc cuối cùng, mỗi ô chạy 0.34 thời lượng theo `bezier(0.42,0,0.3,1)` (giảm tốc dài trước khi vào chỗ); sau khi vào chỗ ~10f có một cú lắc nhỏ giảm chấn rotateX ≤2.5° = "tách" khớp vào rãnh
- 25 ô cắt từ **cùng một tấm poster** (mỗi ô theo vị trí ô lấy phần của chính nó), ghép đủ mới thấy khung hình hoàn chỉnh; ô được làm sáng tối theo hướng (càng nghiêng so với ống kính càng tối)
- opacity lên 1 nhanh theo `tin * 2.5` — mảnh ở xa đã gần như đặc, tránh "cảm giác mờ dần vào" làm loãng cảm giác vật lý
- Poster in tiêu đề phụ INTRODUCING + wordmark brand mẫu (logo + chữ thường), cắt theo các ô, sáng lên ở t=0.42–0.52 chiếm lấy tầm nhìn trong đoạn hold; lúc thoát không mờ riêng, chữ và logo bị xé đi cùng các mảnh; trong đoạn hold cả tấm đẩy gần rất chậm 3%
- Thoát không mờ dần: mỗi ô bay ra xa theo hướng rời khỏi tâm khung (tính bằng `atan2` + rung ±0.8) 620–880px và xoay thêm ±150°, tăng tốc `inCubic`, vật thể bay hẳn ra khỏi khung

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Lưới | 5×5, 380×230px, perspective 900px | nhiều ô hơn thì gợn sóng mịn hơn nhưng từng ô mất sự hiện diện; persp <700 phối cảnh phóng đại dễ lộ lỗi |
| Phân tán ban đầu | dx±450 / dy±300 / dz −210~+490 | tăng phân tán thì mở đầu hỗn loạn hơn, nhưng đường tụ dài ra, phải tăng cửa sổ delay tương ứng |
| Khoảng cách gợn sóng | 0.045/vòng (khoảng cách Manhattan) | >0.07 gợn sóng thành kiểu "điểm danh từng vòng"; <0.03 cả lũ vào chỗ gần như cùng lúc, mất gợn sóng |
| Thời lượng vào | mỗi ô 0.34 (inOutCubic) | rút ngắn thì thành hình "bốp" hơn; phối hợp với khoảng cách gợn sóng để ô cuối vào chỗ ≤0.6 |
| Cửa sổ thoát | cất cánh từ 0.70 + delay×0.5, thời lượng 0.18 (inCubic) | **cửa sổ phải kết thúc trước t≈0.97**: từng dùng 0.72+delay×0.7/0.26 khiến ô góc ra khỏi khung chưa hết, kẹt ở mép khung một giây (tiền lệ 2026-08-05) |
| Khoảng cách thoát | 620–880px (rời tâm + rung ngẫu nhiên) | khoảng cách thiếu sẽ còn sót ở mép khung; ô ở tâm hướng ngẫu nhiên (không có "rời ra xa" để nói) |
| Phối màu poster | `ACCENT_HUE=218` dẫn xuất cả tấm poster (nền sâu tông lạnh + ánh sáng mềm góc trên trái + cung chân trời phát sáng ở đáy) | đổi một hằng số sắc độ là cả tấm đổi màu; đường nối 0.5 px thiết kế, rộng hơn nữa sẽ cắt chữ mất nét |

## Lỗi đã gặp
- Thoát bằng dịch chuyển ra khỏi khung chứ không mờ opacity — mờ dần sẽ đọc thành "biến mất" chứ không phải "bay đi", cảm giác vật lý mất sạch; khi đổi tham số giữ `opacity = min(1, tin*2.5)`, không gắn thêm hạng thoát
- Mọi đại lượng ngẫu nhiên phải đi qua `rand(seed)` có tính xác định (tương đương `random()` của Remotion), ngẫu nhiên thật sẽ gây rung giữa các lần render
- Đoạn hold (t≈0.6–0.7) là cửa sổ duy nhất để đọc chữ; kéo dài nội dung chữ phải đồng thời giãn khoảng cách giữa label mờ đi và ô đầu tiên cất cánh, nếu không chữ chưa đọc xong các ô đã tán
- Logo đừng vắt qua đường nối: đường nối sẽ cắt logo ra một khe mảnh/mép sót, đọc thành ảnh hỏng. Demo căn tâm wordmark vào tâm ô hàng thứ 3, cỡ chữ 22 để cả logo rơi gọn trong ô cột thứ 2, khi mảnh bay tán logo bay đi nguyên vẹn cùng một ô; đổi kích thước logo hoặc lưới thì phải tính lại
- Khi dùng làm chuyển cảnh nên chỉ lấy đoạn bay tán t=0.7–1 chiếu ngược/xuôi mỗi nửa, dán tư liệu hai phía lên mặt các ô cần làm thêm ánh xạ texture

## Mã tham khảo
demos/opening/fracture/
(Fracture.tsx)
