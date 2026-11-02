---
name: canvas-materialize-moves
Mô tả: Hai kiểu "nội dung vật chất hóa lên canvas" — panel-to-canvas hàng đổ thành thẻ (hàng bảng của panel bay ra theo cung, biến hình xuyên container thành thẻ canvas) và diagram-cascade cây sinh nối tầng (sau khi gõ prompt các nút bật ra từng tầng, đường nối mọc trước nút)
Dùng cho: Đoạn tự sự "kết quả sinh ra rơi xuống canvas" của công cụ AI/cộng tác; kiểu A kể "nội dung đã có đổi hình thái tồn tại", kiểu B kể "từ một câu mọc ra một cấu trúc"
Thời lượng: A ~5s (150f) / B ~6s (180f)
Năng lượng: trung bình
Nhãn: ui-entrance
---

## Ý đồ
Tự sự sinh ra trong thư viện chỉ có "viết ra từng chữ trong cửa sổ" (document-typewriter-reveal tài liệu tự viết ra)
và "biểu đồ tự sống dậy" (chart-live-moves), chưa có thẻ nào lo **nội dung rời container, vật chất hóa
thành thực thể mới trên canvas mở**. Thẻ này lấp khoảng đó: canvas là sân khấu, vật được sinh ra là diễn viên
lên sàn. Điểm sống còn của kiểu A là di cư hình thái xuyên container — cùng một mục nội dung từ "hàng" thành "thẻ", vị trí
/rộng cao/bo góc/bố cục nội dung nội suy đồng bộ trên một lò xo, khán giả đọc ra "là nó bay qua
rồi biến" chứ không phải "xóa một cái thêm một cái"; điểm sống còn của kiểu B là thời gian nối tầng — đường dắt ra nút, tầng
nuôi ra tầng, cảm giác cấu trúc đến từ thứ tự trước sau chứ không phải đồng thời.

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A panel-to-canvas hàng đổ thành thẻ | Con trỏ lần lượt bấm ô chọn tích dấu→nút bấm xuống→ba hàng trước nhấc lên rồi bay ra so le theo cung tung lên, giữa đường hình thái hàng và hình thái thẻ cross-fade, hạ xuống có nghiêng góc và ép dẹt khi chạm đất; ô hàng của panel sụp thành khoảng trắng nét đứt | Nhập hàng loạt/một chạm lên bảng: nội dung di cư từ trạng thái danh sách sang trạng thái không gian |
| B diagram-cascade cây sinh nối tầng | prompt gõ ra từng chữ (gõ xong viền xác nhận, sau khi gửi viền chảy sáng = đang sinh)→đáy prompt nhỏ giọt đường nối vào gốc (nhân vật chính viền gradient)→2 con→4 cháu từng tầng kéo ra từ cổng trên, đường nối gấp khúc mang đầu sao chổi đi trước 10f, camera từ cận cảnh prompt kéo xa hé lộ cả cây, thành cây rồi cả cây thở một nhịp | AI sinh sơ đồ cấu trúc/mind map/sơ đồ ER: từ một câu mọc ra một cái cây |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A tích dấu | 14/24/34f từng cái (con trỏ swift cung lần lượt bấm trúng), spring(damping 11, stiffness 300) pop + nét tick vẽ 7f | tích dấu là "báo trước", xóa hết thì khán giả không biết sẽ bay cái nào; tích đồng frame đọc thành đã chọn sẵn tĩnh |
| A so le cất cánh | nút bấm xuống ở 52f, ba hàng nhấc lên ở 56/62/68f (4f: phóng 2% + bóng đậm lên) rồi cất cánh (so le 6f) | cất cánh đồng frame đọc thành copy paste; so le >12f hàng cuối như tụt lại; không nhấc lên mà bay thẳng đọc thành bị xóa |
| A nội suy bay | spring(damping 17, stiffness 95, mass 0.9); vị trí đi theo Bezier bậc hai, điểm giữa nhấc lên 220px; rộng cao hội tụ muộn 3f | bay thẳng đọc thành dịch chuyển chứ không phải "đổ ra"; điểm giữa nhấc <100px mất cảm giác cung; kích thước và vị trí đồng bộ thì thiếu trọng lượng "cha trước con sau" |
| A di cư hình thái | hàng 626×104 → thẻ 486×300, bo góc 18→24, rowOp tắt ở us 0.08→0.4, cardOp sáng ở 0.5→0.8 | hai bộ nội dung cross-fade phải so le — giữa đoạn hai trạng thái cùng hiện là lộ ngay |
| A nghiêng khi hạ | −2.5 / 1.8 / −1.2°, hạ xuống 6f scaleY 0.97 ép dẹt bật lại | toàn dương đọc thành dàn trang lưới; >4° đọc thành rải rác lỗi |
| A mờ tốc độ | SpeedBlur amount 0.32, max 14 (theo hướng tốc độ cung) | chỉ ở đoạn bay; vào vị trí rồi về 0 |
| B gõ chữ | mỗi chữ 0.95–1.2f không đều, dấu cách dừng 1.7f; gõ xong viền thanh prompt chuyển tím xác nhận, +4f bấm nút gửi | gõ đều đọc thành máy; không có trạng thái xác nhận thì giữa "gõ xong" và "bắt đầu sinh" không có móc nhân quả |
| B camera | mở đầu 1.3× đẩy gần prompt ở giữa; sau khi gửi 72f smooth kéo xa về 1.0 | không đẩy gần thì 2s đầu nửa dưới khung trống; kéo xa phải đồng thời với nối tầng, cây mọc trong không gian do cảnh quay "lùi" ra |
| B thời gian nối tầng | gốc = gửi +14f, giữa các tầng 22f, anh em cùng tầng so le 5f; nút spring(damping 14, stiffness 190), gốc scale = trung điểm mép trên (kéo ra từ cổng) | giữa tầng <12f đọc thành ra hết một lần; anh em cùng frame đọc thành sao chép; scale từ tâm đọc thành popup |
| B đường nối đi trước | path cung tròn SVG gấp khúc (cổng đáy cha→đường giữa→cổng trên con) vẽ nét 16f ease-out, sớm hơn nút con 10f; đầu đường một điểm sáng sao chổi | "đường dắt ra nút" là nguồn cảm giác nhân quả; đường muộn hơn nút thì thành vá nét |
| B thở kết thúc | nút cuối +22f bắt đầu, lấy tâm cây làm gốc scale 1→1.03→1 (smooth, 28f), cực quang phía sau đồng thời sáng một nấc | thở là dấu chấm câu của "thành cây"; >1.06 đọc thành lỗi scale |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Phân công với chart-live-moves: thẻ kia là tính sống động của chính biểu đồ dữ liệu (dòng chảy/lưới chấm/nổ trục),
  kiểu B là **quá trình ra đời** của sơ đồ cấu trúc — biểu đồ đang sống ≠ biểu đồ đang được sinh ra, đừng dùng kiểu B để diễn biểu đồ đã có
- Ô hàng của kiểu A phải sụp thành khoảng trắng nét đứt — hàng bay đi mà tại chỗ vẫn nguyên vẹn, "di cư" thoái hóa thành
  "sao chép", ngữ nghĩa mất sạch
- Cửa sổ cross-fade của kiểu A (rowOp tắt trước u≈0.45, cardOp sáng sau đó) là điểm sống còn
  chống lộ; spring có vọt quá, u có thể thoáng >1, opacity nội dung đều phải clamp
- Gốc thở của kiểu B phải là trọng tâm thị giác của cây (demo 960,620) chứ không phải tâm khung hình,
  nếu không đọc thành zoom cả màn hình
- Đầu sao chổi của kiểu B lấy điểm theo độ dài cung của path: gấp khúc dùng cung tròn SVG (lệnh A) chứ không dùng Bezier bậc hai, độ dài mới giải tích tính chuẩn được,
  đầu đường và điểm cuối nét vẽ không tách rời

## Mã tham khảo
demos/interaction/canvas-materialize-moves/
(DiagramCascadeBuild.tsx / PanelToCanvasMaterialize.tsx)
Nguồn bản gốc: miro-promo 84–92s (kiểu A) / 104–116s (kiểu B)
