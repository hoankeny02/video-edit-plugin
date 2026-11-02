---
name: mosaic-reframe
Mô tả: 12 ô gạch biến hình liên tục giữa ba kiểu dàn trang — lưới đều, feature mosaic, thác chéo; vị trí và rộng cao mỗi thứ nội suy riêng, từng ô lệch nhịp nhẹ, giữa các đoạn có hold
Dùng cho: Chuyển cảnh trưng bày "cùng một bộ nội dung nhiều cách nhìn": trình diễn năng lực bố cục của sản phẩm portfolio/thư viện mẫu/album ảnh
Thời lượng: khoảng 7.1s (214f@30fps; hiện ra 0–22f · hold A · A→B 56–92f · hold B · B→C 132–176f · hold C đến 214f)
Năng lượng: trung bình (sắp xếp lại chảy liên tục, không có điểm bùng nổ, khí chất ung dung)
---

## Ý đồ
Cho người xem thấy "bản thân bố cục đang suy nghĩ": cùng 12 nội dung, từ trạng thái hồ sơ ngay ngắn (lưới) thành trạng thái tuyển chọn có chính phụ (feature mosaic), rồi thành trạng thái động có thái độ (thác chéo).

## Cốt lõi chuyển động
- Ba bố cục được mã hoá cứng thành bảng toạ độ theo pixel gốc 1920×1080 (vùng nội dung x 96–1824, y 212–984): A=lưới đều 4×3 (khoảng cách 24); B=mosaic ô 6×4 (ô đầu chiếm vị trí lớn 3×2, khoảng cách 16); C=giấy ảnh dọc 300×372 trải chéo theo (850,214)→(1724,930),
  `rot = −15° + i·3°` tăng dần
- Mỗi ô nội suy **độc lập** tâm x/y, w/h, rot, không dùng transform scale tổng thể — rộng cao thay đổi thật, bo góc đổ bóng không biến dạng;
  vị trí đến trước: w/h chậm 2f, xoay chậm 4f mới hội tụ, xoay của B→C có một lần vượt nhẹ (bezier 0.45,0,0.3,1.22)
- Đường cong đổi chỗ bezier(0.75,0,0.15,1) (khởi chậm → chạy gấp → đuôi dài hạ mềm), A→B mỗi ô 26f, B→C mỗi ô 30f;
  giữa đường theo tiến độ đoạn có đường bao sin nhấc lên (phóng 3.5% + bóng lớn hơn mờ hơn), vào vị trí thì dán lại
- Nhân quả dẫn dắt: viên thuốc màu nhấn của bộ điều khiển phân đoạn Grid / Mosaic / Cascade ở góc trên phải trượt sang mức kế trước (snappy 12f, giữa đường kéo dài ngang),
  các ô trễ 4f mới bắt đầu sắp xếp lại (cha động trước, con theo sau)
- Lệch nhịp: A→B theo số thứ tự quét qua từ dày đến thưa (khoảng 10f); B→C như chia bài, cách đều lần lượt trải ra (khoảng 14f),
  từ B→C thứ tự xếp chồng chuyển thành "ra sau đè lên trên" (trạng thái B không chồng nhau, chuyển đổi không nhìn thấy)
- Ba trạng thái ba giọng điệu: trạng thái B ảnh chính đè chú thích chữ lớn có chân (Featured shot / Golden Hour / Shot 01 · Crash zoom · 4.5 s từng chữ trồi lên);
  trạng thái C các ô mọc viền giấy ảnh trắng 14px, chỗ trống bên trái dưới trồi lên tít lớn có chân + dòng phụ, khung cuối là poster đầy đủ
  (demo là bảng storyboard 12 cảnh của brand mẫu: logo + wordmark ở đầu trang + Storyboard, kết bằng «Every shot, in sequence.» + tagline thương hiệu)
- Mở đầu: 12 tấm ảnh dọc đường chéo lệch nhịp trồi lên (snappy 16f), suốt camera đẩy gần cực chậm 1→1.025

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng đoạn / hold | A→B 26f, B→C 30f; hold A 30f, B 36f, C 34f | hold là chỗ thở để đọc bố cục, ép xuống <20f thì ba đoạn nhoè thành một |
| Độ trễ điều khiển→ô | 4f | 0 = không đọc ra nhân quả; >8f như điều khiển hỏng |
| Khoảng lệch nhịp | A→B 10f, B→C 14f | 0 = cả trang nháy máy móc; >24f thì sóng lấn át bản thân bố cục |
| Thông số thác | Giấy ảnh 300×372, khoảng cách tâm khoảng (79,65)px, rot −15°+3°/ô | Xoay tăng dần là linh hồn của "chuỗi"; góc đều sẽ thoái hoá thành lưới chéo |
| Vị trí lớn mosaic | Ô đầu 3×2 | Đổi bảng slots thì sắp lại chính phụ; đảm bảo có một vị trí neo ≥2×2 |
| Đường bao nhấc lên | scale +3.5%, bóng elevation 6→40 | Quá lớn như popup bay lung tung, 0 đọc thành thanh trượt phẳng |
| Nội dung ô | Ảnh thủ tục SVG (viewBox + slice ≈ cover, tám kiểu phim tông ấm) | Khi đổi ảnh thật giữ container bo góc overflow:hidden + object-fit: cover |

## Lỗi đã gặp
- Nội suy độc lập tâm/rộng cao nghĩa là **không được** đổi sang `transform: scale` — hoạt ảnh rộng cao sẽ gây sắp lại phần tử con, ảnh phải dùng `object-fit: cover`
- Ô cuối của đoạn C cố ý vượt khỏi mép dưới khung, khung cắt là một phần của bố cục; đường chéo của C phải tránh wordmark trên trái và điều khiển trên phải, góc dưới trái để cho tít
- Giấy ảnh dọc sẽ cắt ảnh ngang thành một dải giữa: chủ thể ảnh đặt gần tâm ngang của khung; mặt trời của ảnh chính lệch phải, nhường chỗ cho chú thích dưới trái
- Thứ tự xếp chồng chỉ được đổi ở trạng thái "không chồng nhau" (khung nhảy của B→C), đổi zIndex giữa lúc đang chồng sẽ thấy ô nhảy lớp
- Cửa sổ đoạn + lệch nhịp + độ trễ cộng lại thì ô cuối của B→C đến khoảng 176f mới chốt, thêm đoạn thì phải nén đoạn trước chứ không lùi dài ra (đảm bảo tất cả chốt xong trước t=1)

## Mã tham khảo
demos/transition/mosaic-reframe/
(MosaicReframe.tsx)
