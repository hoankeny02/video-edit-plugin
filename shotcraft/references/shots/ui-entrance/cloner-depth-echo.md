---
name: cloner-depth-echo
Mô tả: Hàng dọc nhân bản — thẻ chính tức thì "photocopy" ra 7 bản sao nửa trong suốt xếp chéo theo chiều sâu thành hàng, dừng một nhịp rồi tất cả tăng tốc hút về bản gốc, hợp nhất + nảy
Dùng cho: Điểm bán hàng kiểu "nhiều bản sao/đa tenant/cảm giác quy mô/xử lý hàng loạt"; một cảnh nói hết "một = rất nhiều"
Thời lượng: 138f (khoảng 4.6s)
Năng lượng: trung bình (kiểu bày ra rồi thu lại)
---

## Ý đồ
Bản dịch UI của ngữ vựng Cloner trong Spline/C4D: một thẻ chính "bụp" một cái photocopy ra 7 bản nhân bản,
xếp đều ra phía sau theo trục Z (cách nhau 250px, độ trong suốt giảm dần 100%→28%, càng xa càng chỉ còn đường viền),
bật ra lệch nhịp thành hàng dọc; dừng ~32f để người xem đếm được "có rất nhiều cái"; rồi tất cả ease-in tăng tốc hút về
bản gốc hợp nhất, khoảnh khắc hợp thể bản gốc nảy 1.06x để thu lại. Demo đưa "một = rất nhiều" vào một điểm bán cụ thể:
một thẻ render của brand mẫu (launch-film) × 8 cảnh quay, lúc hợp thể 8 ô cảnh quay dưới đáy thẻ cùng sáng, tiêu đề rơi xuống "One prompt. / Eight shots." . Phân công với hiệu ứng thị sai depth-layer-moves
(nội dung khác nhau theo lớp): đây là mảng bóng đôi cách đều của **cùng một nội dung**, nghĩa là quy mô
chứ không phải không gian.

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Bố trí chiều sâu | 3D thật perspective 1500, điểm tụ đặt ở trên-trái (360,120); bản nhân bản translateZ = −250·idx, cộng thêm dx=−58·idx / dy=−6·idx | **Điểm sống còn**: chỉ translateZ mà điểm tụ ở giữa thì các bản nhân bản bị bản gốc che hết (không cảm nhận được); dời điểm tụ ra một góc khung, việc lùi ra sau tự đẩy hàng dọc về góc đó |
| Số bản/khoảng cách | 7 bản / 250px | Ít hơn 5 không đọc ra "hàng", nhiều hơn 9 phần đuôi nhoè thành một đám |
| Suy giảm | độ trong suốt 100%→28% tuyến tính; phần tô phai chỉ còn viền màu nhấn; càng xa thêm nhoè độ sâu trường ảnh 0→1.6px | Càng xa càng nhạt, càng "chỉ còn đường viền" = bằng chứng chiều sâu; bản nhân bản chỉ giữ thanh trên + đường gấp khúc + số cảnh, đừng lặp số đọc lớn (chồng thành một đám mã loạn) |
| Bật ra/hút về | spring lệch nhịp 2.2f/bản (damping 15, vọt nhẹ một lần); hút về ease-in mạnh 10f đồng bộ toàn thể, thêm mờ vệt theo tốc độ chiều sâu | Bật ra phải lệch nhịp (cảm giác photocopy), hút về phải đồng bộ (cảm giác thu lại) — nhịp bất đối xứng là chủ ý thiết kế |
| Dừng | 32f, trong lúc đó camera đẩy gần cực chậm 2% + hàng dọc trôi thị sai nhẹ | Dừng quá ngắn không đếm được "có rất nhiều", hoàn toàn đứng yên lại là khung chết |
| Hợp thể | thẻ chính một xung sin 1.06x + một lần sáng viền màu nhấn (suy giảm 14f); cùng khung ô cảnh quay sáng hết, bộ đếm nảy lại | Hút về không nảy thì đọc là phai mờ; nảy = bằng chứng chất lượng |
| Đếm | góc dưới trái 260px "×N" , mỗi bản nhân bản bật ra thì cuộn một ô (5f, ô ra đi lên trên và phai + nhoè dọc theo tốc độ) | Bộ đếm biến "quy mô" từ hình ảnh thành con số; ô cuộn đừng cắt bằng overflow, sẽ cắt luôn vùng toả sáng thành hình vuông |

## Lỗi đã gặp
- demo được chỉnh trên thẻ render tự dựng của brand mẫu (nền tối lime) — thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Bản nhân bản phải render từ sau ra trước để che khuất đúng; độ trong suốt ≤0.005 thì gỡ khỏi cây
- Hai thẻ còn lại cùng lô kênh 3D (bàn xoay tấm dày bị loại, hành lang sửa rồi xem lại) — thuần kiểu trưng bày,
  khả năng hợp với đường máy 3D còn nghi ngờ; thẻ này qua được nhờ động tác kể chuyện "bày ra - hút về",
  thực chiến đừng thoái hoá thành hàng dọc trưng bày tĩnh
- Âm thanh: bày ra là một chuỗi "bụp" nhỏ lệch nhịp, hút về là một tiếng whoosh vút lên, hợp thể là một tiếng "thịch" chắc

## Mã tham khảo
demos/ui-entrance/cloner-depth-echo/
(ClonerDepthEcho.tsx)
