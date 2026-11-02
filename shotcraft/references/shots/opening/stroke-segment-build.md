---
name: stroke-segment-build
Mô tả: Đứt nét thành chữ — tiêu đề tách thành hơn chục đoạn nét rời nhau, sáng lên từng đoạn theo thứ tự xáo trộn, 70% đầu không đọc được, khoảnh khắc đoạn cuối vào chỗ ngữ nghĩa "bốp" một cái thành lập
Dùng cho: Hé lộ tên sản phẩm/số lớn kiểu treo kịch tính ở mở đầu; mỗi video ≤1 lần; phân công với type-assembly/draw-svg-trace: những thẻ đó là "nhìn chữ được lắp ráp/vẽ nét", thẻ này là "ý nghĩa hé lộ trì hoãn"
Thời lượng: 165f (5.5s; hold 2s sau khi hé lộ ở f105)
Năng lượng: thấp lúc đầu, thu về giữa (kiểu kịch tính, frame vào chỗ là điểm năng lượng)
Nhãn: typography
---

## Ý đồ
Tiền lệ phần mở đầu phim «Alien»: tiêu đề không phải được vẽ ra mà là "hiện hình" ra — tách thành
các đoạn nét rời sáng lên theo thứ tự xáo trộn, 70% thời gian đầu khán giả chỉ thấy các đoạn vụn bí ẩn, khoảnh khắc mấy đoạn cuối vào chỗ
đột nhiên đọc ra là chữ gì. "Khoảnh khắc nhận ra" chính là móc câu, cường độ móc câu phụ thuộc vào
thời kỳ không đọc được kéo dài bao lâu, đoạn chìa khóa đè muộn đến đâu.

## Các pha chuyển động
| Pha | Đoạn frame tham khảo | Nội dung |
|------|------|------|
| 1 Nền tối | f0–12 | Tường tím sâu + ánh sáng tường cực nhạt đứng yên (không phải đen chết) |
| 2 Sáng xáo trộn | f12–72 | Điểm bắt đầu của 13 đoạn đầu phân bố theo ease-out (khoảng cách 9f dày dần tới 3f); mỗi đoạn là 7f neon khởi sáng chớp giật (sáng—tắt—sáng—nửa sáng—sáng), sau đó ổn định ở độ sáng 0.58 |
| 3 Nín thở | f72–86 | 14f không thêm đoạn nào, chỉ có dòng điện của ống đèn rung nhẹ — nhịp căng nhất của kịch tính |
| 4 Đoạn chìa khóa | f86 / f93 / f99 | Sống dưới của S → nét ngang giữa của H → đáy bụng của P, ba nhịp rơi xuống |
| 5 Hé lộ | f105 | Tất cả ống đèn 0.58→1, dòng điện dâng lên vọt tới 1.25 rồi hạ xuống (vầng sáng rộng của chính biển đèn dâng lên một lần), cả chữ scale 1→1.02, tường và mặt đất được chiếu sáng |
| 6 Đóng băng | f113–165 | Phụ đề nhô lên rồi hold, camera suốt cả đoạn đẩy gần cực chậm 1→1.035 |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Độ mịn tách đoạn | 4 chữ cái 16 đoạn (chữ hình học một nét 260×400/chữ, bề rộng ống đèn 30, đầu mút tròn, hai đầu mỗi bên chừa 4% khe điện cực) | quá ít đoạn thì thời kỳ kịch tính ngắn; quá vụn đọc thành nhiễu. S tách thành hai đoạn cung ngược chiều, mỗi bên 3 đoạn |
| Bảng thứ tự xáo trộn | xếp tay: nhảy lung tung giữa các chữ cái, "đoạn chìa khóa dễ đọc" (sống dưới S / ngang giữa H / đáy bụng P) đè xuống 3 đoạn cuối | sáng theo thứ tự = không có kịch tính; đoạn chìa khóa ra sớm = tiết lộ đáp án sớm |
| Nhịp sáng lên | thưa→dày (9f→3f, `stagger(.., EASE.out)`) → nín thở 14f → ba nhịp 7f/6f | đều đặn cách đều không có sức căng; nín thở <8f không cảm nhận được, >20f đọc thành bị đơ |
| Thời kỳ không đọc được | 13 đoạn đầu (khoảng 60% thời lượng) không đọc ra chữ | QA lấy frame ở giữa tự hỏi "có đoán ra không", đoán ra được thì xếp lại |
| Nửa sáng → sáng đủ | thời kỳ kịch tính 0.58, hé lộ 1.0 + dâng lên 1.25 | thời kỳ kịch tính quá sáng (>0.8) thì hé lộ không có tương phản "cấp điện" |
| Xung vào chỗ | scale 1.02 + ánh sáng dâng lên | neon là vật treo trên tường, scale lớn sẽ giả; xung kích giao cho ánh sáng |
| Tường nhận sáng | ánh sáng môi trường = 0.12 + 0.5×tỷ lệ đoạn đã sáng + hé lộ/dâng lên | đèn càng nhiều tường càng sáng, về vật lý đáng tin; ánh sáng tường hằng số sẽ làm việc sáng lên mất trọng lượng |
| Phản chiếu mặt đất | lật gương dọc giao tuyến mặt đất, blur 5px, opacity 0.42, càng xa mặt đất càng nhạt | mask viết trong tọa độ cục bộ trước khi lật gương, phía trên giao tuyến phải hoàn toàn trong suốt |
| Đoạn chưa sáng | render có điều kiện (không phải opacity 0) | tiền đề của đứng yên thật lúc kết thúc và "không tiết lộ đáp án" |

## Lỗi đã gặp
- Demo là bản biển đèn neon (nền tối aurora); đổi chất liệu khác (LED đoạn mã, viền phát sáng) thì đường cong khởi sáng và giá trị nửa sáng phải chỉnh lại
- Chữ phụ trên nền tối dùng xám sáng — bản đầu demo tiêu đề phía trên xám tối đè lên nền sâu không nhìn thấy (P1 tự kiểm bắt được)
- Ánh sáng tràn lúc hé lộ đừng vẽ thêm một đốm sáng xuyên tâm — sẽ tạo thành một điểm sáng bẩn ở giữa chữ; để vầng sáng rộng của chính biển đèn (hình dạng chính là chữ) dâng lên một lần
- Phản chiếu là cả biển đèn render hai lần (mỗi lần hai lớp SVG Gaussian blur), chi phí render cảnh đơn nhân đôi; khi hiệu năng căng thì cắt phản chiếu trước
- Giới hạn số chữ: từ 4–6 chữ cái là tốt nhất; từ dài thì thời kỳ không đọc được khó kiểm soát, số đoạn bùng nổ
- Thẻ này sống nhờ "khoảnh khắc nhận ra", tiêu đề phải là từ khán giả quen biết (tên sản phẩm/loại như SHIP/LIVE),
  từ tự đặt không có gì để "nhận ra"
- Âm thanh: sáng từng đoạn kết hợp tick dòng điện ngắn gọn của neon khởi sáng (thưa, âm lượng giảm theo bậc thang), đoạn nín thở chỉ giữ tiếng ù tần số thấp, frame vào chỗ một tiếng impact + có thể nối riser làm nền

## Mã tham khảo
demos/opening/stroke-segment-build/
(StrokeSegmentBuild.tsx)
