---
name: wipe-transitions
Mô tả: Chuyển cảnh quét hình học — blinds-slice rèm cuốn cắt dải (12 lá 3D lệch nhịp lật mặt thành sóng, sóng quét qua thì cả trang đổi từ A sang B)
Dùng cho: Chuyển cảnh thông dụng mà trang cũ mới đều đứng yên, một đường biên hình học quét qua hoàn tất bàn giao; không phụ thuộc bố cục có phần tử phù hợp, dùng ở đâu cũng được
Thời lượng: trạng thái trước ≥20f + quét ~56f + kết ≥40f, khoảng 4.4s (132f)
Năng lượng: trung bình
---

## Ý đồ
Thư viện chuyển cảnh đã có ba họ: họ xuyên qua (chui vào), họ giấu cắt (che cắt), họ khối (trang là
vật thể). Thẻ này là họ thứ tư **họ quét hình học** — trang cũ mới đều đứng yên, một đường biên hình học quét
qua hoàn tất bàn giao, hình dạng quét là ngữ nghĩa: quét theo dải là "rèm cuốn từng lá lật mặt đổi trang". Khác với
kiểu C xuyên cửa sổ của shot-transitions (quét bằng mặt nạ phần tử): C dùng phần tử thật trong trang làm mặt nạ
(phụ thuộc bố cục), thẻ này là hình học thuần — tính thông dụng chính là định vị. Hợp với tiến ngang, ngữ nghĩa lật trang.

## Cách làm
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A blinds-slice | 12 lá 3D thật rộng 160px (bảng đôi preserve-3d: mặt trước lát A, mặt sau lát B xoay sẵn 180°, backface hidden), dùng chung phối cảnh 1900px quanh trục dọc của chính nó rotateY 0→180°, lệch nhịp thành sóng; khi lá đứng nghiêng lộ ra rãnh tối sau lá | Ngữ nghĩa lật trang/tiến lên; trang có tuyến đọc ngang |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Sóng | Bắt đầu 24f, lá i nhảy = 24 + 28·(i/11)^0.78 (khoảng cách 3.4f→2.1f, càng lật càng nhanh); mỗi lá lò xo vật lý damping 13 / stiffness 75 (~13f tới 180°, ≈5° vượt rồi hạ về) | Cùng lúc 4–5 lá đang xoay mới đọc thành "sóng"; EASE.out lệch nhịp khoảng đầu 9f, sau lá đầu tiên là chờ trống, sóng trông lề mề |
| Lá nhận sáng | Mặt xoay rời ánh sáng chính làm tối theo 0.5·sin θ (chuyển sắc theo bề rộng lá), mặt xoay về ánh sáng chính ở ~35° lướt qua một vệt sáng screen, đường mảnh nhận sáng 2px ở mép lá ∝ sin θ; rãnh tối lộ ra khi đứng nghiêng #1d1712→#120d0a chính là đường biên | Rãnh tối 3D thật + nhận sáng tự nó là "vạch sáng" của đường biên quét, không cần chồng thêm đường nối SVG |
| Gỡ mặt nạ | Lá cuối lò xo hội tụ (|θ−180°|<0.3° liên tục 4 khung, demo ≈80f) rồi gỡ toàn bộ lá 3D, trang B trả thẳng | opacity 0 không tính là gỡ, clip-path / lớp 3D còn sót phá đứng yên thật, chữ trong lớp 3D cũng không sắc nét bằng phẳng |
| Kết thúc | Sau khi gỡ mặt nạ ≈50f chốt (≥40f; vạch mảnh đầu báo vẽ lại một lần, camera 1.02 hạ về 1) | R1 |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Đường biên quét phải có vạch sáng/highlight — wipe không có vạch sáng đọc thành chuyển cảnh PPT, điểm sống còn;
  kiểu này dựa vào rãnh tối lộ ra khi lá đứng nghiêng + đường mảnh nhận sáng ở mép lá làm đường biên
- Quét hình học cả video ≤2 lần, đừng dùng liên tiếp cùng video (hai lần "đường biên quét qua" đọc thành cảm giác khuôn mẫu)
- Gỡ mặt nạ phải đợi lá cuối lò xo hội tụ (≈80f) mới làm, gỡ sớm một khung là lá nhảy vị trí lộ tẩy
- Hai trang phải tương phản mạnh (demo: giấy trắng ấm vs cả trang đỏ son; hai trang là hai trang liên tiếp của một ấn phẩm brand mẫu, đầu trang là wordmark brand mẫu,
  chữ khổng lồ «Frame.»→«Craft.»), và lưới dàn trang tốt nhất cùng cấu trúc với bề rộng lá (12 cột × 160px) — hai trang cùng tông khi lật chỉ thấy rãnh tối
- Vignette / hạt chỉ vẽ một lần ở lớp ngoài cùng, đừng vẽ vào từng trang (lát mỗi lá sẽ mang một đoạn vignette riêng, chỗ khe lá lộ tẩy)

## Mã tham khảo
demos/transition/wipe-transitions/
(BlindsSlice.tsx)
