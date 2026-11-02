---
name: print-texture-transitions
Mô tả: Chuyển cảnh chất in ấn — ink-bleed-reveal mực loang để lộ (viền loang dạng râu bung ra nuốt cảnh cũ)
Dùng cho: Kiểu thẩm mỹ giấy mực cho đường nối đổi cảnh; họ thứ ba song song với ba kiểu giao gậy/kiểu xuyên qua — chuyển cảnh kiểu "môi trường hiện hình"
Thời lượng: 4–4.5s (đoạn loang 55–80f + đứng yên kết ≥30f)
Năng lượng: trung bình (hiện hình dần dần, không có nhịp va đập)
---

## Ý đồ
Ngôn ngữ chuyển cảnh đã có giao gậy (ba kiểu shot-transitions) và xuyên qua (transition-travel)
, đều là ẩn dụ không gian/quang học. Kiểu này mở họ thứ ba: **ẩn dụ môi trường** — hình ảnh mới không phải "đến"
mà là được "in nhuộm" ra, gọi thẳng trí tưởng tượng vật lý của thẩm mỹ giấy mực trong thư viện: như một giọt mực rơi trên
giấy xuyến chỉ loang ra nuốt cảnh cũ, hữu cơ, có cảm giác viết. Tự nhiên hợp với video tông paper/ink,
là một lựa chọn đường nối "họ môi trường" ngoài light-leak-burn (rò sáng màu nhấn).

## Chọn kiểu
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A ink-bleed-reveal mực loang để lộ | Trang mới qua mặt nạ tròn hữu cơ viền loang dạng râu bung ra từ điểm rơi mực, nhanh chậm không đều nuốt cảnh cũ | Thay thế cảnh cũ→cảnh mới; cảm giác viết, tông kể chuyện |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Viền loang | SVG mask hình tròn trắng gắn `feTurbulence(fractalNoise, baseFrequency 0.02, octaves 3, seed cố định)` + `feDisplacementMap scale 60→160 tăng theo khung` | filter chỉ nhào hình dạng mặt nạ, nội dung luôn rõ nét; seed bắt buộc ghi chết (tính xác định) |
| Loang | Bán kính [20,98f]→[0,1450px] Easing.out(quad), nhân nhiễu nhanh chậm không đều `1+0.08·sin(0.32f)·env` (env suy giảm về 0 ở 20f cuối) | Tròn mở rộng đều thì đọc thành iris thường — nhiễu chính là "tính khí của mực" |
| Viền mực | Hai lớp mặt nạ tròn dẫn trước cảnh mới 20–42px: mép ngoài độ đục 0.42 + feather 3.2px, lõi trong 0.86 + feather 1px, ngoài nữa +110px feather nặng quầng ẩm (0.12); 14–22f rơi trước một chấm mực nhỏ | Không có viền mực đọc thành wipe iris thường; viền mực quá rộng quá đặc đọc thành lỗ giấy cháy |
| Hiện hình | Cảnh mới trong mặt nạ scale 1.035→1 (20–100f ease-out), trước khi gỡ mặt nạ về đúng 1 | Không thu thì khung gỡ mặt nạ sẽ giật một cái |
| Gỡ mặt nạ khi kết | Sau khi loang đầy (khung ~100) gỡ SVG mask, trải thẳng cảnh mới | feTurbulence có rung dưới pixel, không gỡ thì cuối không bao giờ thật sự đứng yên (tiền lệ render thực của lô này) |
| Kết thúc | Cảnh mới vào vị trí rồi đứng yên thật ≥30f | R1 |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Quy tắc một đường nối một kiểu giống shot-transitions: chuyển cảnh môi trường không chồng với trắng loé/rung màn;
  kiểu này với họ môi trường light-leak-burn cùng một video cộng lại ≤2 lần, nhiều hơn thì video đọc thành quảng cáo nhà in
- Giữa đoạn loang nội dung cảnh cũ sẽ xuyên qua lỗ nhiễu lộ ra từng mảnh trong chốc lát — đọc thành chất vết mực
  là hiệu ứng hữu cơ chấp nhận được, nhưng cảnh cũ mà là mặt người/logo v.v. phần tử dễ nhận ra thì đọc thành lỗi, tránh
- Chuyển cảnh chậm (đoạn động tác 55–80f), đoạn nhịp nhanh đánh liên tiếp đừng dùng — ở đó dùng kiểu B quăng máy của shot-transitions

## Mã tham khảo
demos/transition/print-texture-transitions/
(InkBleedReveal.tsx)
