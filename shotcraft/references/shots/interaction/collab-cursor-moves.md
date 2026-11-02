---
name: collab-cursor-moves
Mô tả: Con trỏ cộng tác làm diễn viên — lớp không khí cast-ensemble năm con trỏ quần chúng (bay vào so le + trôi sin + cameo gõ chữ + tụ lại vây xem)
Dùng cho: Cảnh canvas chủ đề cộng tác/nhiều người, trải cho khung hình hơi ấm "cả nhóm đang có mặt"
Thời lượng: A ~5.2s (156f)
Năng lượng: A thấp trung bình (lớp không khí, có thể đệm cho mọi độ dài)
---

## Ý đồ
Con trỏ trong thư viện xưa nay là "công cụ thao tác" (con trỏ của cursor-flyover
là hướng dẫn bấm của một con trỏ). Thẻ này nâng con trỏ cộng tác có bảng tên danh tính thành **diễn viên**:
năm con trỏ vào cảnh so le rồi tiếp tục trôi làm hạt không khí, cảm giác "cả nhóm đang có mặt" hoàn toàn dựa vào chúng, trong đó một con
còn có thể dừng lại gõ chữ (phần diễn cameo). Con trỏ SVG + chip bảng tên chi phí cực thấp, mật độ tự sự
cực cao, là luận chứng thị giác rẻ nhất của chủ đề "cộng tác".

## Kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A cast-ensemble | 5 con trỏ màu có tên spring bay vào so le bảng trắng storyboard của brand mẫu (nhóm avatar bật ra đồng frame, note dán mang màu tác giả)→trôi sin hai tần số đóng quân→một con treo trên điểm chèn gõ ra tiêu đề thẻ brief→cuối cùng cả nhóm smooth tụ lại vây xem | Lớp không khí cả video cho sản phẩm kiểu canvas/bảng trắng; ngoài nội dung chính cần hoạt tính nền "người khác cũng ở đó" |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| A vào cảnh | 5 con delay 2/7/11/16/22f so le, spring(damping 15, stiffness 80); bảng tên muộn 10f mờ vào + nổi lên 12px; nhóm avatar phải trên bật ra đồng frame (bề rộng ô lớn theo lúc bật) | bảng tên xuất hiện cùng frame với con trỏ đọc thành miếng dán; mờ vào theo giảm tốc mới là "người đến rồi tự giới thiệu" |
| A trôi | chồng sin hai tần số (0.055/0.021 rad/f, mỗi con pha khác nhau), biên độ ±40/26px | sin một tần số đọc thành quả lắc; hai tần số khác pha mới là "ngẫu nhiên của tay người" |
| A cameo gõ chữ | 48–104f gõ 29 chữ (1.6–2.4f/chữ rung xác định, sau dấu cách dừng thêm 0.9f); mũi tên con trỏ treo trên neo điểm chèn trong dòng, xuống dòng cũng đi theo; lúc gõ tay vững (trôi ép về 0) | tính riêng vị trí mũi tên và điểm chèn thì chắc chắn lệch; neo độ rộng bằng không trong dòng để trình duyệt dàn trang tính hộ bạn |
| A tụ lại | từ 98f 28f smooth đến vị trí vây xem quanh thẻ (không đè tiêu đề và tiêu đề phụ), biên độ trôi suy giảm còn 25% giữ lại | sau khi tụ lại trôi không được về 0 — nhóm con trỏ hoàn toàn đứng yên đọc thành treo máy |

## Lỗi đã gặp
- Demo được chỉnh trên khung hình dựng tay (bảng trắng trắng sứ + note + thẻ brief, tên bảng gắn logo brand mẫu, tiêu đề "Ship a launch film by Friday.") — tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến,
  lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Màu bảng tên = mã hóa danh tính, cả video phải nhất quán (xanh = Designer thì luôn xanh); giữa chừng đổi màu khán giả sẽ tưởng đổi người
- Khi đổi nội dung tiêu đề giữ nguyên số chữ và số dấu cách, nhịp gõ (rung mỗi chữ lấy theo chỉ số, dấu cách dừng thêm) và frame kết thúc mới không đổi
- Con trỏ trôi không bao giờ được che nội dung chính đang đọc — lớp không khí phải nhường cảnh, phạm vi trôi tránh vùng an toàn của chủ thể
- Phân công với cursor-flyover: kia là con trỏ "thao tác UI" (bấm có payload), thẻ này con trỏ "diễn cho bạn xem" (dịch chuyển chính là cốt truyện); con trỏ cần bấm cái gì thì quay lại thẻ đó
- Âm thanh: vào cảnh mỗi con một tiếng pop cực nhẹ, đoạn trôi im, đoạn gõ chữ bàn phím khẽ

## Mã tham khảo
demos/interaction/collab-cursor-moves/
(CursorCastEnsemble.tsx)
Nguồn bản gốc: figma-devmode 0:05 + toàn bộ miro-promo + pitch-app 82–90s cameo gõ chữ
