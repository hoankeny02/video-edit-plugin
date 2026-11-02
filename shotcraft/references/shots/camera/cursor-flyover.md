---
name: cursor-flyover
Mô tả: Sau khi nhìn từ trên cao cả trang, camera lần lượt bay tới bốn vùng tính năng zoom-in cận cảnh, con trỏ SVG đến trước một bước để chỉ, nhấp để lại gợn sóng và kích hoạt phản hồi giao diện, cuối cùng kéo về nhìn từ trên cao
Dùng cho: Tham quan tính năng của sản phẩm một trang: một cảnh quay dẫn người xem xem hết bốn vùng tính năng, con trỏ làm "ngón tay hướng dẫn viên"
Thời lượng: khoảng 8.0s (240f@30fps; nhìn từ trên cao 22f · bốn trạm mỗi trạm 44f (bay 20f + dừng 24f) · kéo về 24f · hold 18f)
Năng lượng: trung bình (bay hành trình đều, nhịp dựa vào gợn sóng khi nhấp để đánh dấu)
---

## Ý đồ
Thay phương án tiết kiệm cảnh "bốn tính năng bốn đoạn dựng": một camera liên tục xâu bốn góc thành một tuyến tham quan, con trỏ là người đại diện sự chú ý của người xem — nó đến đâu, nhấp đâu, người xem nhìn đó. Liên tục không gian cũng khiến quan hệ vị trí giữa các tính năng được nhớ luôn.

## Cốt lõi chuyển động
- demo dùng nền sáng porcelain (trắng lạnh + xanh cobalt), tổng quan workbench của brand mẫu (logo + wordmark thanh trên) dàn trang gốc 1:1 vẽ trên canvas thế giới 2400×1500: nhìn từ trên cao s=0.66 xem toàn cảnh, cận cảnh s=1.3 (chữ 32px thế giới → 42px màn hình, đọc được)
- Camera là bước theo bảng tra: CAMS[0] nhìn từ trên cao → tâm bốn module (trên trái Frames rendered → trên phải Shot previews → dưới phải Release flags → dưới trái Top shots), ba kênh `x/y/s` dùng in-out bất đối xứng (bezier 0.55,0,0.18,1: khởi dứt khoát, hạ rất mềm) nội suy; giữa đường bay giữa các trạm s kéo ra xa thêm ~8% rồi đẩy lại (hop), và theo tốc độ màn hình thêm motion blur định hướng (SpeedBlur amount 0.09, chặn ở 8px)
- Công thức biến đổi `translate(960 − x·s, 540 − y·s) scale(s)` — x/y là "điểm camera nhắm" (px thế giới), đổi bảng là đổi tuyến tham quan
- **Con trỏ là tay, camera là mắt**: con trỏ đi trước (swift 16f, một cung nhẹ vuông góc với dịch chuyển, độ cong đầu cuối bằng 0), camera trễ 2f khởi, 20f chốt; con trỏ "ngắm" một nhịp trên mục tiêu rồi nhấn (clickAt = khởi + 22f), nhấn 3f co về 0.84 rồi vượt nảy lại; con trỏ vẽ trong không gian màn hình, trên màn hình luôn là 40px
- Bốn điểm hạ mỗi điểm nhắm vào một control thật, nhấp là có phản hồi giao diện: điều khiển phân đoạn 30D→90D (thanh trượt tịnh tiến + số lớn giá trị cũ trượt lên, giá trị mới từ dưới trồi lên + 12 cột lệch nhịp lò xo tới độ cao mới) / tooltip điểm dữ liệu vượt bật ra + đường dẫn hạ xuống / công tắc lò xo trượt + thanh tiến độ xám 0→25% / dòng bảng nhuộm màu + thanh nhấn + dấu tick vẽ nét
- Mỗi lần nhấp kích hoạt gợn sóng vòng 80px (18f, scale 0.3→1.5 mờ dần)
- Sau trạm 4 camera smooth 24f kéo về nhìn từ trên cao, bốn trạng thái cùng khung ("ảnh gia đình kết thúc tham quan"), đoạn đuôi đẩy gần cực chậm 1%

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ phóng cận cảnh | s=1.3 (nhìn từ trên cao 0.66) | Dàn trang gốc của thế giới, độ phóng suy ngược từ "chữ cần đọc ≥40px chiều cao chữ màn hình", >1.6 thì module ra khỏi khung |
| Nhịp bước | Bay 20f / dừng 24f | Dừng là chỗ đọc tính năng, ngắn hơn 15f thành "quét qua" không có "tham quan" |
| Con trỏ dẫn trước | Khởi sớm 2f, đến vị trí sớm 6f | 0 = con trỏ bị camera kéo đi (như quay màn hình); >10f người xem nhìn con trỏ trước rồi mới tìm hình |
| Gợn sóng khi nhấp | 18f, scale 0.3→1.5 | Gợn sóng là máy đếm nhịp, bốn lần nhấp cách đều (mỗi 44f) — kết hợp SFX click bốn lần liên tiếp |
| Thứ tự tham quan | Trên trái→trên phải→dưới phải→dưới trái | Đổi bảng CAMS / TARGETS là đổi tuyến; giữ module kề nhau được thăm kề nhau, nhảy chéo gây chóng mặt |
| Kéo về kết thúc | smooth 24f về nhìn từ trên cao | Không kéo về thì dừng ở module cuối; kéo về làm bốn trạng thái cùng khung thành poster |

## Lỗi đã gặp
- Dùng ảnh chụp sản phẩm thật thì điểm hạ TARGETS phải đánh dấu lại vào tâm control trong ảnh chụp; ảnh chụp phải có độ phân giải gốc ≥ độ phóng cận cảnh 1.3 lần (Q2)
- x/y của bảng camera là toạ độ px thế giới, tỉ lệ rộng cao của canvas thế giới đổi (như đổi sang dọc) cần đánh dấu lại cả bảng
- Con trỏ và camera đã tách rời (mỗi bên một bảng), nhưng chênh khung khởi/đến vị trí của hai bên phải sửa thành cặp, nếu không lúc nhấp camera còn đang động, phản hồi giao diện bị motion blur ăn mất
- Motion blur đừng cho nhiều: UI nền sáng ở cuối đoạn hop vẫn tốc độ cao, amount > 0.12 sẽ đọc thành "mất nét" chứ không phải "chuyển động"

## Mã tham khảo
demos/camera/cursor-flyover/
(CursorFlyover.tsx)
