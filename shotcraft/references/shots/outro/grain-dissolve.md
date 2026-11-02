---
name: grain-dissolve
Mô tả: Cả dòng chữ nổ tung thành hạt nhiễu sôi sục và hiện ra khung chọn vùng gạch chéo, đám nhiễu nhanh chóng ngưng tụ thành chữ hiệu ngắn cỡ lớn hơn phát sáng, dịch chuyển tắt dần về 0 rồi giữ khung
Dùng cho: Tuyên bố ra mắt kiểu "XX. Now Live" ở phần kết; nhịp hội tụ năng lượng nén câu thông tin dài thành chữ hiệu thương hiệu ngắn
Thời lượng: khoảng 2.0s (60f@30fps; hoá cát 0.26–0.56s · ngưng tụ 1.2–1.42s · đông đặc hạ xuống kết)
Năng lượng: khá cao (xung năng lượng ngắn gọn một lần, điểm khớp nhịp outro tự nhiên)
---

## Ý đồ
Quay "một câu cô đọng thành một từ" thành sự kiện vật lý: câu trước tiên mất ổn định sôi lên thành hạt (thông tin tan rã), khung chọn vùng gợi ý "đang chọn trích xuất", rồi toàn bộ năng lượng hạt sụp về tâm thành chữ hiệu ngắn lớn hơn sáng hơn: người xem đọc ra "tất cả quy về nó".

## Cốt lõi chuyển động
- Chuỗi filter là động cơ duy nhất: `feTurbulence` (fractalNoise, baseFrequency 0.9→1.3) + `feDisplacementMap` (scale 0→52) + `feGaussianBlur` (0→1.1px), cả ba do cùng một đường cong `burst` điều khiển (t=0.13–0.28, outCubic)
- Nhiễu "sôi" dựa vào `seed = floor(t*46)` đổi hạt giống từng frame: mỗi frame một ảnh nhiễu mới, hạt không bao giờ đứng yên
- t=0.60–0.71 cross-fade: cả dòng chữ (26px) mờ đi, chữ hiệu ngắn (44px đậm) hiện dần, cả hai dùng chung một filter: việc chuyển xảy ra lúc sôi nhất, người xem không thấy đổi chữ
- t=0.68–0.90 đường cong `lock` kéo displacement scale và blur về 0, hạt "đông đặc" thành nét chữ rõ
- Quầng sáng trắng ba đoạn: kỳ hoá cát 0.3 sáng yếu → ngưng tụ vọt lên 0.7 → sau t=0.88 hạ về 0.45, trong chuỗi filter hai lớp bloom trắng lạnh "sáng chặt + sáng rộng" (feGaussianBlur → feColorMatrix → feMerge, bán kính khoảng 4–33px) thở đồng bộ; SVG rasterize theo lưới gốc 1920×1080 nên hạt mới mịn
- Khung chọn vùng gạch chéo (dãy đường 45° + tay nắm bàn cờ pixel ở bốn góc) hiện ra theo burst, t=0.55–0.64 rút đi: lui trước khi ngưng tụ, không cướp chủ thể

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| displacement scale | đỉnh 52 | <30 chỉ là "xơ mép nhẹ"; >80 hạt tản đến mức không nhận ra đường viền, "mơ hồ còn đọc được" là ranh giới dưới của chất hoá cát |
| baseFrequency | 0.9 → +0.4 | Càng cao hạt càng mịn; dưới 0.5 thành méo khối lớn chứ không phải "cát" |
| Tốc độ đổi seed | floor(t*46), 46 lần trong 2s | Giảm xuống thì thấy ảnh nhiễu lặp lại; giữ tốc độ đổi ảnh ≥20 lần/giây |
| Cửa sổ hoá cát | 0.13–0.28 (outCubic) | 0.13 đầu chữ sạch dừng lại là "trạng thái bình thường trước khi mất ổn định", cắt đi thì không có đối lập |
| Cross-fade ngưng tụ | 0.60–0.71 (inOutCubic) | Phải hoàn tất việc đổi chữ trong đoạn sôi nhất; sớm hơn sẽ lộ tẩy thấy bóng chồng hai dòng chữ |
| Đường bao quầng sáng | burst·0.3 + cond·0.7 − settle·0.45 | Đỉnh vọt lúc ngưng tụ là vị trí khớp nhịp, đè lên điểm nhấn BGM; hạ xuống đừng về 0, chừa ánh sáng mềm "hơi ấm dư" |

## Lỗi đã gặp
- Văn bản demo là `{ <tên brand mẫu>. Now Live }` → ngưng tụ thành chữ hiệu tên brand mẫu (toàn chữ thường); khi đổi sang chữ hiệu ngắn của dự án thì cả hai `<text>` đều phải đổi: câu cả dòng `{ XX. Now Live }` và chữ hiệu ngắn XX phải chỉ cùng một đối tượng, nếu không mạch kể bị đứt
- Chữ hiệu ngắn dài ra (>6 ký tự) cần đồng thời thu cỡ chữ hoặc nới rộng bw của khung chọn vùng, nếu không sau ngưng tụ vượt ra khỏi vị trí khung, trọng tâm thị giác lệch: demo với tên brand 15 ký tự thu cả dòng chữ từ 33px xuống 26px, chữ hiệu ngắn từ 54px xuống 44px, phạm vi điểm rơi của hạt cát rời cũng đồng thời nới theo mặt chữ của chữ hiệu
- `feDisplacementMap` trên Safari hiệu năng khá kém, thẻ này là cảnh ngắn 2s nên chấp nhận được; kéo dài thời lượng phải đo thực tốc độ frame
- Khung chọn vùng rút đi (0.55–0.64) phải sớm hơn lúc ngưng tụ hoàn tất (0.71): khung lưu đến sau khi đông đặc thì đọc thành "chọn chưa xong", ngữ nghĩa ngược

## Mã tham khảo
demos/outro/grain-dissolve/
(GrainDissolve.tsx)
