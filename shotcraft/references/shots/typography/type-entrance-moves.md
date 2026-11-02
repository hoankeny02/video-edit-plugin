---
name: type-entrance-moves
Mô tả: Một kiểu vào của chữ tiêu đề — letter-drop-physics ký tự rơi (trọng lực đập xuống, nảy, đứng nghiêng ngả, nhịp cuối cả bọn đứng nghiêm về chỗ)
Dùng cho: vào của tiêu đề lớn/thẻ chữ chương; cùng loại loại trừ nhau với type-assembly-moves (hệ tập kết), document-typewriter-reveal (máy đánh chữ), chọn một
Thời lượng: một kiểu 5s (gồm hold và kết thúc đứng yên; đoạn chuyển động ~116f, demo 150f)
Năng lượng: trung bình-cao (thú vị vật lý)
---

## Ý đồ
Thư viện vào của tiêu đề đã có máy đánh chữ (cảm giác tài liệu điềm tĩnh) và hệ tập kết (chữ từ nơi khác hội tụ), thẻ này bổ sung
cảm giác hài vật lý — ký tự từ trên trời rơi xuống, đập đất nảy, đứng nghiêng ngả xiêu vẹo, nhịp cuối
cả bọn đứng nghiêm về chỗ, hợp với phá băng mở màn tông nhẹ nhàng (demo cho tên brand mẫu rơi đập đứng vững,
phụ đề "Every shot lands on the beat." nổi ra theo nhịp về chỗ). Vào của tiêu đề cùng phim ≤2 loại (P4).

## Cách làm
| Kiểu | Cách làm | Dùng cho |
|------|----------|----------|
| A letter-drop-physics ký tự rơi | Ký tự so le đập xuống từ đỉnh, trọng lực tăng tốc + hai lần nảy suy giảm + chạm đất đứng nghiêng, nhịp cuối toàn thể ngay ngắn về thẳng | Mở màn tông nhẹ nhàng; phá băng tiêu đề "cảm giác vật sống" |

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Rơi | Ký tự thứ i nhảy từ khung 4+36·(1−(1−i/(n−1))^1.5) (chữ đầu cuối cố định ở 4f / 40f, khoảng cách càng lúc càng dày; demo 9 ký tự 6.5→1.6f); y = −DROP + DROP·(t/24)² (trọng lực) → 4u(1−u) nảy parabol 30% → nảy hai 9% | Tỉ lệ suy giảm nảy 30%/9% là điểm ngọt của "có đàn hồi mà không ồn"; từ ba lần nảy trở lên đọc thành thạch |
| Nghiêng | Khoảnh khắc chạm đất rotate về ±6° theo hash seed và giữ | Góc nghiêng là một nửa của "cảm giác vật lý"; toàn thể chạm đất thẳng đứng đọc thành vào bằng dịch chuyển thường |
| Nhịp về chỗ | Sau khi toàn bộ dừng (như khung 110) 6f ease-out toàn thể rotate→0 + scale 1.06→1 | Toàn thể về chỗ là dấu chấm câu — về chỗ so le sẽ làm rã nghi thức "đứng nghiêm" |
| Kết thúc | Chuyển động xong đứng yên thật ≥20f | R1: giai đoạn đứng yên mọi thuộc tính khoá chết (gồm cả sau khi góc nghiêng về 0) |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Tiếng đập đất là vị trí ứng viên phụ thuộc mạnh vào âm thanh (sound-design §4.5): ghim khung từng chữ sẽ làm cảm giác trọng lượng gấp đôi,
  bản không tiếng cũng thành lập nhưng thiếu một nửa sức mạnh
- Giữa các ký tự không làm va chạm thật (demo là quỹ đạo độc lập của từng ký tự) — giãn chữ ra là được;
  muốn "đụng nhau nghiêng" cần nướng sẵn quỹ đạo, chi phí cao lợi nhuận mỏng
- Chọn từ tránh chữ cái có nét đuôi xuống (g/j/p/q/y) hoặc chỉnh mặt đất riêng theo hình chữ — demo dán đất theo đường cơ sở,
  nét đuôi xuống sẽ "cắm vào" mặt đất
- Vào của tiêu đề tự mang chú ý cao — đừng tranh sân khấu cùng khung với các cảnh vào năng lượng cao khác

## Mã tham khảo
demos/typography/type-entrance-moves/
(LetterDropPhysics.tsx)
