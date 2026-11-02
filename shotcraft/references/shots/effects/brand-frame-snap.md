---
name: brand-frame-snap
Mô tả: Ngữ pháp khung màu thương hiệu: một vòng khung dày màu đặc mọc ra trước nội dung bao trọn toàn màn hình, cửa sổ quay màn hình rơi vào trong khung; khi chuyển chế độ, cả vòng khung đổi màu cứng cùng frame + bố cục trong cửa sổ đổi cùng frame, một borderColor làm xong ba việc: điều hướng chương/nhắc trạng thái/lộ thương hiệu
Dùng cho: Lớp bao bọc toàn video cho phim sản phẩm hai chế độ/hai chương (xanh dương = chế độ A, xanh lá = chế độ B, mã hoá bằng màu); thương hiệu hoá cho tư liệu quay màn hình thật
Thời lượng: một lần đổi màu ~4.7s (140f); bản thân khung có thể hiện suốt video
Năng lượng: trung bình (khoảnh khắc đổi màu cao, thời gian còn lại là lớp bao bọc yên tĩnh)
Nhãn: transition
---

## Ý đồ
Quay màn hình trải kín thẳng thì không có sự hiện diện của thương hiệu, thêm watermark logo lại rẻ tiền. Thẻ này dùng một vòng
khung dày màu thương hiệu để "đóng khung" bản quay: khung **xuất hiện trước nội dung** (dựng khung trước rồi
mới đặt tranh vào, tạo cảm giác nghi lễ), sau đó màu khung trở thành mã ngữ nghĩa của cả video: trong
demo, xanh cobalt = Design, đỏ cam = Dev Mode (phim gốc là xanh dương/xanh lá; mấu chốt là sắc độ đối nghịch + chênh lệch độ sáng). Khi chuyển chương, cả vòng khung đổi màu cứng trong một frame, không gradient, đổi màu cứng chính là
tương đương thị giác của âm "sang số"; bố cục trong cửa sổ đổi A→B cùng frame, nhãn góc và huy hiệu đổi chữ đồng bộ, ba chỗ cùng frame
cộng hưởng để đóng đinh "chuyển chế độ". Phân công với theme-switch-moves: thẻ đó đổi
làn da của chính UI (có đường quét làm biên), thẻ này đổi lớp bao bọc "khung" (cùng frame không có biên),
ngữ nghĩa là chuyển chế độ/chương chứ không phải chuyển giao diện.

## Cốt lõi chuyển động
- Khung dùng 4 dải màu đặc (không dùng thuộc tính border), độ dày 0→60px snappy 19f
  mọc ra (frame thứ 2 đã thấy khung), lỗ khung bo góc 22px (bốn góc bù khối màu), dải màu phủ một lớp
  men mỏng sáng trên tối dưới; đổi màu = đổi background trong cùng một frame, frame xác định
- Cửa sổ sản phẩm (1560×864, bố cục pixel gốc) spring(damping 15, stiffness 115)
  từ dưới 660px + nghiêng trước 18°→0 + scale 0.88→1 rơi vào trong khung (từ frame 10, giữa
  quá trình khung mọc ra), lúc rơi áp motion blur dọc theo tốc độ, bóng đổ co lại theo độ cao 70→22
- Động cơ: con trỏ 56–80f trượt theo cung về công tắc Design | Dev ở thanh tiêu đề, 80 nhấn xuống, 84 nhả ra = frame đổi màu
- Frame đổi màu có bốn việc cùng frame: khung đổi màu + bố cục trong cửa sổ A→B đổi cứng (cột phải bộ kiểm tra màu sáng→
  bảng CSS tối, cột trái layer→tokens, khung chọn xanh→chú thích cam) + nhãn góc dải khung đổi chữ
  (DESIGN→DEV MODE, góc trên phải luôn có chữ tên brand mẫu, trên dải màu dùng logo bản trắng đơn sắc) + trạng thái công tắc
- Lúc đổi màu phủ 3 frame loé trắng hướng tâm (0.6 bắt đầu, suy giảm theo bậc, dải khung sáng nhất) + độ dày khung nảy
  tắt dần (exp(-0.24t)·cos(0.95t)·12px) + nội dung khựng ~1%, tạo cảm giác va đập của "sang số";
  dư chấn: đường chú thích vẽ ra lệch nhau 3f, viên thuốc số liệu vượt đích rồi bật ra

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ dày khung | 60px (1080p), nhãn góc chữ đậm 30px viết hoa toàn bộ | Quá mỏng thì đọc như viền, nhãn góc cũng không đủ cỡ chữ dễ đọc; >64px bắt đầu ăn vào vùng nội dung |
| Khung mọc | 19f snappy, trước cửa sổ 10f | Khung phải dựng trước: nội dung đến trước khung bao sau thì đọc như chữa cháy |
| Cửa sổ hạ xuống | spring(damping 15, stiffness 115), y 660→0 + rotateX 18°→0 + scale 0.88→1 | Rơi vào "trong khung" là mấu chốt ngữ nghĩa, điểm rơi phải hoàn toàn nằm phía trong dải khung |
| Thời điểm đổi màu | demo 84f (frame nhả con trỏ); dừng một nhịp (cửa sổ yên vị ≥30f) rồi mới đổi | Hạ xuống chưa ngồi vững đã đổi thì người xem chưa kịp lập mã "xanh = chế độ hiện tại" |
| Xung loé trắng | 3f, bậc 0.6→0.2, hướng tâm (chỗ dải khung sáng nhất) | Giúp mắt ghi nhận "frame này đã đổi"; >4f đọc thành nhấp nháy nền, cướp mất vai của việc đổi màu |
| Nảy độ dày | cos suy giảm exp, biên độ đầu 12px | Chỉ đổi cứng thì hơi khô; nảy là phản hồi cơ học "số vào khớp" |

## Lỗi đã gặp
- Demo được chỉnh trên cửa sổ công cụ thiết kế tự dựng (nhãn góc dải khung là logo + chữ tên brand mẫu, trên canvas là một thẻ quảng bá brand mẫu); thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Đổi màu phải thật sự cùng frame: khung, bố cục trong cửa sổ, chữ nhãn góc, ba thứ này lệch nhau dù chỉ 2f thì "sang số"
  vỡ thành ba animation nhỏ
- Mã hoá màu phải giữ nguyên cả video: trong đoạn khung xanh dương không được xuất hiện phần tử UI chính màu xanh lá, mã bị pha loãng thì đổi màu chỉ còn là đổi màu
- Khung là lớp bao bọc chứ không phải nhân vật chính: cả video đổi màu ≤2 lần, đổi nhiều thì đọc như đèn neon (nguyên tắc tiết chế P4)
- Độ tương phản giữa hai màu thương hiệu của hai chế độ phải đủ (demo xanh cobalt #2F55FF / đỏ cam #FF5B1F, sắc độ đối nghịch + chênh lệch độ sáng); đổi giữa hai màu lân cận cùng độ sáng thì coi như không đổi
- UI trong cửa sổ giữ màu mực trung tính, màu nhấn chỉ đi theo chế độ (đoạn xanh dương thì trạng thái chọn là xanh dương, đoạn cam thì chú thích là cam), nếu không mã bị màu của chính UI pha loãng
- Âm thanh: frame đổi màu ghim một tiếng click cơ học/sang số gọn, loé trắng cùng frame với tiếng; đoạn khung mọc có thể để im

## Mã tham khảo
demos/effects/brand-frame-snap/
(BrandFrameSnap.tsx)
Nguồn phim gốc: figma-devmode 0:28–0:32 + 0:43–0:47
