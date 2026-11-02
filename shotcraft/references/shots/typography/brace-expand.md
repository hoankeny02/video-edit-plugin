---
name: brace-expand
Mô tả: Một cặp ngoặc nhọn nhỏ sát nhau xuất hiện ở chính giữa, rồi bật ra hai bên có một lần overshoot và phóng to tới cỡ tiêu đề, độ rộng clip của chữ buộc chặt vào mép trong của ngoặc, chữ lộ ra từ giữa như kéo màn, sau khi dừng thì letter-spacing nới nhẹ
Dùng cho: thẻ chữ tiêu đề cho sản phẩm dành cho dev/kỹ thuật; mở đầu chương; một nhịp tối giản cần "một ký hiệu hoàn thành việc reveal"
Thời lượng: khoảng 4s (120f@30fps: con trỏ 0–6f → 6f ngoặc nhỏ cắt cứng → 14f bật ra → 40–64f letter-spacing nới → phụ đề → hold)
Năng lượng: trung bình (overshoot đơn là đỉnh duy nhất, còn lại đứng yên)
---

## Ý đồ
Trong các thủ pháp reveal tiêu đề, thẻ này tiết kiệm nhất: không thanh mặt nạ, không từng chữ, không dịch chuyển — chỉ để
một cặp ngoặc đi về hai bên, chữ được "ngoặc ra". Nó mang sẵn chất code (`{}` là ngoặc nhọn),
nên trong ngữ cảnh sản phẩm kỹ thuật đọc thành "đây chính là thân nội dung". Điểm sống còn là độ rộng clip **phải buộc chặt
vào vị trí ngoặc**: một khi chữ tự fade-in hoặc tự quét vào, ngoặc thoái hóa thành đồ trang trí, cảm giác kéo màn mất sạch.

## Cốt lõi chuyển động
- Khung 0 là một con trỏ nhập liệu nhấp nháy ở trung tâm (chất trình soạn thảo, không phải khung trống); ở 6f bị một cặp "{}" 0.4 lần, mép trong sát nhau
  **cắt cứng thay thế** (không fade-in), đứng yên 8f — trước tiên thiết lập "đây là một cặp ngoặc"
- Bật ra `ex = springAt(f, 14, { damping: 14, stiffness: 130 })`: sau khi nhảy ~8f vào vị trí, ~11f đỉnh overshoot ≈9%, ~24f hội tụ, một lần nảy rõ ràng
- Đồng bộ phóng to `sc = mix(0.4, 1, ex)`; nửa rộng màn `x = (HALF − INNER)·ex·sc`, tâm ngoặc `±(x + INNER·sc)`
  (HALF=676, INNER=64) — **dịch chuyển và scale nhân với nhau**, bản thân việc phóng to cũng đang đẩy ngoặc ra; khi ex=0 mép trong hai ngoặc vừa khít nhau
- Độ rộng reveal của chữ `clip.width = 2x` (buộc chặt vào mép trong ngoặc), hai bên feather 14px (khi clip hẹp thì feather co theo)
- Chữ đồng bộ `scale(sc)`, dùng chung một sc với ngoặc; sau khi dừng letter-spacing −0.05em → −0.03em nới ra (40–64f smooth) — "thở ra một hơi"
- Chất cảm (midnight): ngoặc monospace 300px xanh điện + glow (đỉnh glow đi theo overshoot, hạ xuống ở 34–64f), đoạn bật ra nhanh
  thêm motion blur có hướng theo vận tốc ngang (amount 0.22, chặn trên 16, lúc dừng bằng 0); tiêu đề (demo là tên brand mẫu, toàn chữ thường) 164px độ đậm 800 gradient trắng→xanh lạnh; nền chấm lưới trình soạn thảo (32px, mờ dần xuyên tâm) +
  đèn đỉnh + dải sáng đường chân trời, dưới ngoặc có một vệt phản chiếu lạnh nới rộng theo lúc bật ra
- Dư âm: dòng mắt `// shot recipes for your agent` (monospace 32px màu cyan) vào từ 44f với letter-spacing thu lại, phụ đề (câu ngắn của brand Frame motion. Craft the shot.) từ 54f hiện từng từ có làm mờ; 70–120f cả khung đẩy gần chậm 1→1.012
- Định vị toàn bộ tuyệt đối (ngoặc / khung clip / chữ đều tính left theo đường giữa 960), **không dùng flex**: chiều rộng đổi suốt, flex sẽ sắp xếp lại

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Ngoặc xuất hiện | 6f cắt cứng thay con trỏ | Cắt cứng là đúng (ký hiệu "bốp" một cái đã ở đó); đổi sang fade-in thì thiếu mấy khung "nhìn rõ ngoặc trước", bật ra thấy đột ngột |
| Bật ra | 14f bắt đầu lò xo damping 14 / stiffness 130 (≈9% overshoot) | Overshoot là đỉnh duy nhất của cả phim; damping ≥18 đọc thành trượt ra, không có lực "chống"; <12 nảy hai lần đọc thành thạch |
| Nửa khoảng cách | HALF = 676px (tâm ngoặc), INNER = 64px (tâm ngoặc đến mép trong) | Quyết định bề rộng tiêu đề chứa được: lòng trong = 2·(HALF−INNER) = 1224px |
| Phóng to | `mix(0.4, 1, ex)`, ngoặc 300px / chữ 164px | 0.4 là lượng của "cỡ chữ nhỏ"; điểm đầu >0.8 không thấy phóng to, <0.3 ngoặc lúc đầu nhỏ như dấu câu |
| Chiều rộng văn án | "tên brand mẫu" 164px khi dừng đo thực ≈1130px (lòng trong 1224px trừ feather hai bên) | Chữ hẹp hơn lòng trong quá nhiều thì ngoặc chưa tới vị trí chữ đã lộ đủ, cảm giác kéo màn yếu đi; rộng hơn lòng trong thì hai đầu bị cắt |
| Nới letter-spacing | −0.05 → −0.03em, 40–64f smooth | Cú này là "nhịp thở sau khi dừng"; nới xong chữ rộng ra, phải nằm gọn trong lòng trong |
| Motion blur | SpeedBlur amount 0.22 / max 16 | amount 0.35 thì khung đỉnh ngoặc nhòe thành ba vạch ngang, không nhận ra là ngoặc |

## Lỗi đã gặp
- **Độ dài văn án phải khớp với HALF**: clip chỉ cắt chứ không scale — đổi sang tiêu đề dài thì chữ bị ngoặc cắt mất hai đầu,
  phải đồng thời tăng HALF (hoặc giảm cỡ chữ); chiều rộng chữ tiếng Trung xấp xỉ gấp đôi tiếng Anh, 6 chữ Hán đã gần giới hạn
- Chiều rộng clip lớn lên từ 0, nên chữ **luôn lộ từ giữa ra hai bên**: trọng tâm
  thị giác của văn án phải ở giữa (một câu ngắn một dòng căn giữa là tốt nhất), câu dài ngắn lệch hai bên sẽ lộ ra khó chịu
- Ngoặc và chữ phải dùng chung một `sc`: viết riêng hai đường scale (dù số giống nhau)
  sẽ lệch vào mấy khung overshoot — ngoặc đã vào vị trí mà chữ vẫn đang lớn
- Overshoot chỉ một lần: mọi chuyển động khác của cả phim đều không có overshoot, để dồn sự chú ý vào
  động tác "chống ra"; chồng thêm back / overshoot lò xo khác thì mất giá trị
- Chiều cao khung clip viết cứng 220px (tiêu đề 164px chừa dư trên dưới), khi đổi cỡ chữ lớn phải đồng bộ — nếu không trên dưới bị cắt
- Âm thanh: cú bật ra đáng một tiếng đóng mở cơ khí/gỗ ngắn gọn, sau khi dừng thì im;
  kỷ luật phối xem sound-design.md

## Mã tham khảo
demos/typography/brace-expand/
(BraceExpand.tsx)
