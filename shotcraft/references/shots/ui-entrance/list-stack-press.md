---
name: list-stack-press
Mô tả: Thẻ danh sách lần lượt bay lên từ đáy khung hình thành chồng, mỗi thẻ hạ xuống ép nảy cả chồng, bộ đếm đồng bộ nhảy một ô
Dùng cho: Cảnh quay kiểu feed/radar/hộp thư "mỗi ngày có cái mới"; danh sách tài sản nhấn mạnh sự tích luỹ liên tục
Thời lượng: khoảng 3s (18–88f)
Năng lượng: trung bình
---

## Ý đồ
"Chồng có trọng lượng": mỗi thẻ mới đáp xuống, cả chồng đã yên vị bị ép xuống rồi nảy lại — người xem đọc từ phản hồi vật lý ra "đây là thứ thật sự tích góp được". Bộ đếm đồng bộ nhảy ô đóng đinh cảm giác số lượng.

## Cốt lõi chuyển động
- **Nhịp chuẩn bị (anticipation, mượn nguyên tắc 2 của Disney)**: trước khi thẻ đầu bay lên cho một nhịp chuẩn bị cấp đoạn — bộ đếm sáng trước thẻ đầu 4–6f về 0 / co nhẹ scale(0.96)→1, dẫn mắt tới vùng chồng rồi mới cho thẻ đầu vào khung. Chỉ làm một lần cấp đoạn, không thêm cho từng thẻ
- Thẻ bay vào từ dưới khung hình, nghiêng nhẹ luân phiên rồi phẳng ra, theo nhịp cách đều xếp chồng từng thẻ
- Mỗi thẻ đến thì ép cả chồng xuống 6px, 8f nảy lại (xung stackPress — tức follow-through của nguyên tắc 5: động năng của thẻ mới truyền cho cả chồng rồi đệm tiêu tán, nét này là nguồn của "có trọng lượng")
- Sau khi hạ xuống thì thu kết theo phân cấp kéo lê (nguyên tắc 5): thân thẻ dừng trước → cả chồng nảy lại → thanh highlight mọc ra sau (trễ 2–4f) — ba việc cùng khung xảy ra thì đọc là đổi texture
- Cuối cùng một lượt quét sáng glaze lướt qua cả chồng
- Bộ đếm DigitRoll không gian màn hình hạ một thẻ cuộn một ô; camera đi theo chồng xuống dưới

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Nhịp | CUES=[18,30,42,54,66] (cách đều 12f), mỗi thẻ bay 22f, bezier(0.45,0.05,0.25,1.12) cuối vọt | Ít thẻ (5 thẻ) có thể cách đều; vào cảnh số lượng lớn mới cần tăng tốc dần (đối chiếu R2 của deck-deal) |
| Vào cảnh | Dâng lên từ dưới 600px, nghiêng luân phiên ±2° rồi phẳng, scale 1.06→1 | Nghiêng luân phiên phá đối xứng; nghiêng cùng hướng đọc là copy-paste |
| Cảm giác chồng bị ép | Khi thẻ sau tới thì ép cả chồng xuống 6px, 8f nảy lại (xung [cue,cue+4,cue+8]→[0,6,0]) | Đây là nét then chốt của "có trọng lượng", cắt đi thì chồng chỉ còn là dàn trang đơn giản |
| Bóng | Hai lớp softShadow đổi theo độ cao so với mặt đất: trên không elevation≈56, yên vị 3 (bị ép thì sát đất hơn); đoạn bay theo tốc độ thêm motion blur dọc | Bóng hội tụ theo độ cao, cùng một bộ ngôn ngữ với deck-deal/spotlight |
| Highlight liên động | Sau khi hạ xuống trễ 2–4f ở dòng tên dự án (đo thực trên ảnh chụp trong thẻ y156–176) mọc màu nền bút highlight màu nhấn (phim mẫu là hổ phách) rộng bằng tên dự án, multiply chồng dưới chữ (dài 7f + phai 5f); thẻ cuối cách điểm cắt chỉ ~12f, ép xuống dài 5f + phai 4f | Highlight là động tác thứ cấp (nguyên tắc 5/8): đi sau động tác chính (hạ xuống ép nảy), không cùng khung tranh cảnh; nhịp của phần tử cuối phải ép theo ngân sách khung còn lại, không thể chép nguyên của các cái trước |
| Quét sáng glaze | Rộng 360px, rotate 14°, mixBlendMode soft-light, sau khi thẻ cuối yên vị khung 74→87 quét từ −500 đến 2300, cắt vào bên trong bo góc của từng thẻ | Quét sáng cả cảnh chỉ một lần, quét cả chồng chứ không từng thẻ (Q4) |
| Bộ đếm (thủ pháp digit-roll) | Vị trí odometer liên tục pos: mỗi thẻ hạ xuống thì pos dọc dải số +1 ô, một ô cuộn yên trong 8f, bezier(0.25,0.8,0.25,1); lượng cuộn=pos·lineH cuộn xuống liên tục dọc dải 0-9 gấp đôi | Đếm và hạ không đồng bộ thì lộ ngay; **cuộn một ô phải ngắn hơn khoảng cách thẻ hạ (12f) và ô cuối phải cuộn yên trước khi cảnh kết** — cách viết lấy count làm key gắn lại rồi cuộn lại mỗi lần đều phải cuộn từ 0 mất 22f, ở nhịp 12f lần trước mãi không cuộn xong, khung cuối dừng ở 4 (tiền lệ PR #40); dải số ghép đôi + overflow hidden + tabular-nums (không bật tabular sẽ rung ngang) |
| Camera | zoom 1.35→0.86 một đường cong liên tục đi theo chồng xuống (cấp từng khung cho PageCam2D, tránh vận tốc về 0 tại phím chia đoạn) | Vị trí camera nhìn thẳng (xem lỗi đã gặp), camera chỉ đi theo dọc |

## Âm thanh
Mỗi thẻ hạ xuống không lồng tiếng dài từng thẻ; đếm yên ghim click-camera (phim mẫu ghim ở f648), đoạn chuyển vào ghim transition-soft (f623). Nếu lồng pop từng thẻ thì tham chiếu ba mẹo chống súng máy S2.

## Lỗi đã gặp
- Cảnh thông tin dạng chồng/danh sách phải nhìn thẳng (Q6) — khi cả video nghiêng hoá thì cảnh này từng bị hoàn lại riêng về nhìn thẳng; vị trí camera cách điệu thì kiểm chứng theo từng cảnh, không áp toàn cục
- Highlight quét glint từng thẻ bị bác hai lần (Q4), highlight dùng thanh nền màu nhấn tĩnh là được, để chuyển động cho ép nảy
- Cùng bộ từ vựng động tác với history-list-stack (đoạn đuôi của thẻ document-typewriter-reveal) — cả video cùng một thủ pháp chỉ làm nhân vật chính một lần (P4), hai chỗ cùng dùng thì một chỗ phải hạ xuống vai phụ
- Thông số anticipation/phân cấp kéo lê mượn từ 12 nguyên tắc Disney (bản tinh luyện tích hợp sẵn trong skill pixel2motion), không phải tiền lệ người dùng — là gợi ý mặc định chứ không phải luật; xung đột với tiền lệ thì tiền lệ ưu tiên
- Biên độ động tác chuẩn bị phải vượt ngưỡng mắt thấy (tiền lệ deck-deal 2026-07-09: biên độ nhỏ người dùng hoàn toàn không cảm nhận, phóng lên 12 lần mới qua) — render xong tự kiểm tra "không xem từng khung có thấy được đang tích lực không"

## Mã tham khảo
demos/ui-entrance/list-stack-press/ListStackPress.tsx (gốc template/src/aifl/live/ScenePapers.tsx)
