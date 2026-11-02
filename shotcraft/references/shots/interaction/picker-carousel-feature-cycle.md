---
name: picker-carousel-feature-cycle
Mô tả: Bộ chọn dọc kiểu di động — viên thuốc tiêu điểm đứng yên, nội dung đi xuyên qua nó, mỗi mục có giảm tốc outQuint rõ rệt hút vào rồi hoàn toàn đứng yên, chia lớp điều khiển độ trong suốt/cỡ chữ/độ xám theo khoảng cách tới tâm, khi hạ xuống viên thuốc thở scaleY cực nhẹ
Dùng cho: Cảnh quay danh sách đọc lần lượt tên tính năng/tên bối cảnh; demo tương tác "chọn một"; trình bày điều khiển kiểu picker của sản phẩm di động
Thời lượng: khoảng 3.6s (108f@30fps)
Năng lượng: trung bình (mỗi lần hút vào là một nhịp, 5 nhịp tiến đều)
---

## Ý đồ
Làm ra cảm giác vật lý của việc "chọn": khung tiêu điểm là cố định, là nội dung đang cuộn rồi bị hút lại.
Mỗi mục dừng xong phải **thật sự đứng yên mấy frame** — cuộn liên tục đọc thành hoạt ảnh loading, dừng lại mới đọc thành
"mục này được chọn". Suy giảm theo khoảng cách (độ trong suốt + cỡ chữ + độ xám ba kênh suy giảm cùng lúc) là cách duy nhất khiến
tầm mắt khán giả luôn khóa vào dòng ở giữa.

## Cốt lõi chuyển động
- Khung nhìn 300×170px (5 dòng × rowH 34), viên thuốc tiêu điểm cố định ở vị trí dòng thứ 3
  (`top: rowH*2`), nền trắng + viền 1px `#E3E3E6` + `0 2px 8px rgba(0,0,0,.06)`
- Cả đoạn `t 0.05→0.95` chia đều thành STEPS=5 bước; dịch chuyển trong bước
  `outQuint(min(1, local/(1−HOLD)))`, đoạn đuôi HOLD=5/14 hoàn toàn không động
  (mỗi bước ≈0.65s = di chuyển ≈0.42s + đứng yên ≈0.23s)
- Cả danh sách `translateY(rowH*2 − pos*rowH)` — di chuyển là nội dung, viên thuốc dịch chuyển bằng không
- Suy giảm theo khoảng cách (`d = |i − pos|`) chia ba đoạn: opacity khi `d≤1` thì 1→0.55,
  `1<d≤2` thì 0.55→0.18; fontSize 17→14px (theo `d/2`);
  color `d<0.5` dùng INK, `d<1.5` dùng MID, xa hơn dùng `#B9B9BE`
- Icon trong dòng opacity `max(0, 1 − d*1.6)` — chỉ dòng tiêu điểm nhìn thấy icon
- Sau khi hạ xuống viên thuốc `scaleY 1 + sin(min(1, land/0.6)·π)*0.06` thở một cái
  (`land` chỉ >0 trong đoạn HOLD, tức là hút xong mới thở)
- Mask alpha mờ dần 26% trên dưới của khung nhìn (`mask-image` trong suốt→không trong suốt), để mục vào ra tự nhiên biến mất

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Cao dòng/số dòng thấy được | rowH 34px × 5 dòng, tiêu điểm ở dòng 3 | số dòng thấy được phải lẻ, nếu không dòng tiêu điểm không nằm chính giữa thị giác |
| Số bước | STEPS=5, cửa sổ t 0.05→0.95 đều | 5 nhịp là giới hạn thoải mái của 3.6s; 7 nhịp mỗi nhịp bị ép xuống 0.46s đọc không rõ |
| HOLD | 5/14 ≈ 0.357 (đuôi mỗi bước đứng yên≈0.23s) | **điểm sống còn**: HOLD về 0 thì thành cuộn đều, mất hẳn ngữ nghĩa "hút vào" |
| Easing hút vào | outQuint (tác động lên local/(1−HOLD)) | giảm tốc gấp của outQuint chính là cảm giác "bị nam châm hút", outCubic quá mềm |
| Suy giảm opacity | 1 → 0.55 (d≤1) → 0.18 (d≤2) | dòng kề giữ 0.55 để khán giả cảm nhận "trên dưới còn nội dung"; hạ xuống 0.3 thì cô lập |
| Suy giảm fontSize | 17→14px, theo min(1, d/2) | chênh cỡ chữ là độ sâu trường ảnh tầng hai; chỉ làm độ trong suốt sẽ trông dẹt |
| Hiển thị icon | max(0, 1 − d·1.6) | chỉ dòng tiêu điểm mang icon, là dấu hiệu thêm của "mục hiện tại" |
| Viên thuốc thở | scaleY 1→1.06→1, hạ xuống xong chạy hết trong 0.6·HOLD | 0.06 đã là giới hạn; lớn hơn nữa đọc thành bản thân viên thuốc đang động, giành cảnh của nội dung |

## Lỗi đã gặp
- Viên thuốc phải là **lớp cố định `translateY` dịch chuyển bằng không**, thở `scaleY` cũng không được kèm
  dịch chuyển, nếu không khung tiêu điểm trôi, ngữ nghĩa "nội dung đi xuyên tiêu điểm" mất hiệu lực ngay
- Suy giảm theo khoảng cách viết trên `fontSize` sẽ kích hoạt reflow từng frame (cao dòng cố định nên bố cục không nhảy),
  cao dòng mà đổi thành auto thì sẽ rung; rowH phải ghi cứng
- Mờ dần dùng mask alpha `mask-image`, đừng chồng khối màu giấy: nền một khi là gradient/có đốm sáng, mask khối màu sẽ lộ dải biên hình chữ nhật
- Icon app vuông 24×24 bên ngoài trái (nền tối + logo brand mẫu bản trắng đảo) dùng
  `margin:-12px 0 0 -186px` định vị tương đối so với tâm khung hình; đổi bề rộng khung nhìn phải đổi cả 186px
- ITEMS là 7 tên tính năng của brand mẫu ("Shot recipe cards" v.v.), đổi sang tên tính năng khác thì
  độ dài chữ thay đổi sẽ ảnh hưởng cảm giác căn giữa — một dòng vượt 300px thì phải thu cỡ chữ chứ đừng xuống dòng

## Mã tham khảo
demos/interaction/picker-carousel-feature-cycle/
(PickerCarouselFeatureCycle.tsx)
