---
name: fui-hud-moves
Mô tả: FUI/HUD ngắm cắn khớp: reticle-lock-on, khung ngắm gồm bốn góc chữ L bay vào từ ngoài khung, vượt đích bật lại rồi cắn khớp khoá mục tiêu
Dùng cho: Mọi trường hợp điểm danh mục tiêu kiểu "nhìn vào đây" (thay cho vẽ mũi tên/khoanh đỏ, hình không bị đóng băng)
Thời lượng: 2–3s (demo 90f)
Năng lượng: khá cao (frame cắn khớp là điểm đánh)
Nhãn: ui-entrance
---

## Ý đồ
Mô-típ có thể trung tính hoá từ giao diện khoa học viễn tưởng hư cấu (Jarvis/Territory): bắt giữ trong chuyển động.
Bốn góc chữ L lao vào từ ngoài khung, vượt đích bật lại, "tách" một tiếng cắn khớp vào bốn góc của phần tử mục tiêu rồi bật nhãn
phân công với freeze-annotate: thẻ đó đóng băng hình để chú thích, thẻ này điểm danh ngay trong dòng chảy.

## Kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A reticle-lock-on | Bốn góc L = cùng một cặp hình chữ nhật lấy bốn bản đối xứng, bay vào (10f out cubic) và co lại (2.2×→0.94×→1 vượt đích bật lại) tách rời nhau; frame cắn khớp mục tiêu hơi sáng lên + nhãn back bật ra | Điểm danh mục tiêu; khớp nhịp mạnh của hiệu ứng âm thanh |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Quãng bay vào | lao vào từ ngoài khung ≥1000px | Quãng ngắn thì đọc như "góc xuất hiện" chứ không phải "lao tới" |
| Vượt đích | co quá đến 0.94× rồi bật lại 1 | Không vượt đích thì không có cảm giác cắn khớp "tách" |
| Frame cắn khớp | overlay trắng của mục tiêu loé nhanh 0.55→dừng 0.28 + nhãn bật ra cùng frame | Hơi sáng và nhãn lệch frame là vỡ |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Một video ≤2 lần: dùng liên tiếp đọc như khuôn mẫu quân sự; hai lần khoá phải nhắm vào mục tiêu khác nhau
- Âm thanh: frame cắn khớp một tiếng "tách" (click cơ học chứ không phải âm UI game, nằm trong biên S1)

## Mã tham khảo
demos/effects/fui-hud-moves/
(ReticleLockOn.tsx)
