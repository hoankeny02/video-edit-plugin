---
name: letterspace-materialize
Mô tả: Wordmark giãn chữ rộng, mọi ký tự vẽ nét liên tục song song để kết tinh — tất cả chữ cái cùng frame hạ bút, nét mọc liên tục như viết tay, cùng frame khép lại thành từ; wordmark thương hiệu hiện hình trên nền không khí
Dùng cho: Wordmark thương hiệu xuất hiện ở outro/intro (wordmark xương mảnh giãn chữ rộng; demo là wordmark brand mẫu viết thường toàn bộ); chữ đề chương; khung đóng cần cảm giác tĩnh lặng/cao cấp
Thời lượng: đứng yên ~15f + vẽ nét ~50f + đứng yên trạng thái cuối ≥30f; cả đoạn 3–4s
Năng lượng: thấp (nghi thức tĩnh lặng, hoàn thành trong một hơi thở)
Nhãn: typography, outro
---

## Ý đồ
Wordmark không phải mờ vào cũng không phải máy đánh chữ, mà là "kết tinh": nét của tất cả chữ cái cùng lúc
bắt đầu mọc liên tục, như một bàn tay vô hình viết mọi chữ cái cùng lúc, trong cùng một khoảnh khắc khép lại
thành từ. Hai điểm sống còn: **liên tục** (nét phải là quá trình vẽ liên tục, không được che mask
theo đoạn — nửa đầu rồi nửa sau sẽ bị nhìn thấu; frame trung gian nào cũng phải như "đang viết dở");
**đồng bộ** (mọi chữ cái cùng frame hạ bút, cùng frame hoàn thành — so le từng chữ là ngữ nghĩa máy đánh chữ,
ở đây là nghi thức cả từ một khối).

## Cốt lõi chuyển động
- Mỗi ký tự dùng SVG path nét xương (glyph một nét), chuẩn hóa pathLength +
  strokeDashoffset từ 1→0 vẽ liên tục
- Mọi ký tự dùng chung một tiến độ p: cùng frame hạ bút, chuẩn hóa pathLength đảm bảo các chữ cái
  có độ dài nét khác nhau cùng frame khép lại (không làm delay/jitter theo từng ký tự)
- Tỷ lệ glyph: vuông vức hơi rộng (tỷ lệ rộng/cao mặt chữ ≈1.07, tiền lệ đo thực: glyph dọc dài bị
  phán "quá dài dọc"); nét mảnh + giãn chữ rộng (letterSpacing ≈0.6em). Wordmark demo là
  của brand mẫu (quy chuẩn thương hiệu yêu cầu viết thường toàn bộ): chữ thường hình học một nét, bụng chữ là hình tròn đúng,
  trong khung nhìn cao 64 thì đường cơ sở 59 / chiều cao x 22 / phần vươn lên 5, tổng thể ×1.3 phóng to, nét co ngược để giữ 5.5px
- Đường cong vẽ: tổng thể ease-in-out, giữa nhanh hơn một chút đầu cuối chậm hơn một chút (cảm giác hạ bút và nhấc bút)
- Nền: gradient không khí/cảnh trống quay thật (loại cảnh núi hoàng hôn), wordmark là chuyển động duy nhất trong khung hình

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng vẽ | ~50f (f16 bắt đầu, f68 kết thúc @30fps) | <30f không đọc ra quá trình "vẽ"; >80f lề mề |
| Tính đồng bộ | mọi ký tự cùng frame bắt đầu/kết thúc, so le bằng 0 | tiền lệ: bản so le từng chữ bị phán "tất cả chữ cái phải hoàn thành viết trong cùng một lúc" |
| Tính liên tục | pathLength mọc liên tục, không nhảy vọt theo đoạn | tiền lệ: bản mask theo đoạn bị phán "phải là các nét vẽ liên tục" |
| Glyph | xương một nét, tỷ lệ rộng/cao mặt chữ ~1.07, nét mảnh | dọc dài (tỷ lệ <0.8) bị phán; nét dày mất cảm giác kết tinh |
| Giãn chữ | ~0.6em | giãn chữ rộng là bản sắc của thẻ này; <0.3em thì chuyển sang thẻ vẽ nét thường |
| Đứng yên trạng thái cuối | ≥30f | sau khi kết tinh xong phải để khán giả đọc trọn từ một lần |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Phân công với draw-svg-trace: thẻ kia là vẽ nét thông dụng (icon/minh họa/phần tử đơn);
  điểm sống còn của thẻ này là nghi thức kết tinh cả từ **đồng bộ toàn ký tự**, và giới hạn trong ngữ cảnh wordmark thương hiệu
- Phân công với type-assembly-moves: thẻ kia là lắp ráp khối chữ (dịch chuyển ghép lại);
  thẻ này nét mọc từ không thành có, ký tự không dịch chuyển
- Glyph xương cần path vẽ tay (đường viền chữ có sẵn của font là viền hai nét, cảm giác vẽ nét khác);
  13 glyph chữ thường của demo (v i d e o - s h t c r a f) mỗi cái mang chiều rộng w riêng,
  thực chiến ưu tiên dùng lại thư viện glyph trong demo; chữ cái nhiều nét con (chấm của i, nét ngang của t/f) xếp
  theo thứ tự vẽ ở cuối path, sau khi chuẩn hóa pathLength vẫn cùng frame khép lại
- Nền của bản gốc (superhuman-promo) là cảnh núi hoàng hôn quay thật + phản chiếu mặt nước; demo dùng
  gradient xấp xỉ, thực chiến nên dùng cảnh trống quay thật/AI sinh ra

## Mã tham khảo
demos/opening/letterspace-materialize/
(LetterspaceMaterialize.tsx)
Nguồn bản gốc: superhuman-promo.mp4 ≈4.5–6.5s
