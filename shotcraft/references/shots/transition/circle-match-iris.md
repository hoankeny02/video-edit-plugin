---
name: circle-match-iris
Mô tả: Cắt quang khuẩu khớp tâm tròn — quang khuẩu bung ra từ tâm một phần tử hình tròn trên trang, biểu đồ tròn của trang mới trong vòng nối đúng vào cùng một vòng tròn; match cut cho quang khuẩu một điểm neo ngữ nghĩa
Dùng cho: Đường nối có phần tử hình tròn ở tiền cảnh (avatar/icon/nút tròn) và chủ thể hình tròn ở hậu cảnh (biểu đồ donut/vòng tiến độ); thẻ kỹ thuật chuyển cảnh
Thời lượng: 5.5s / 165f (vào + nhìn chăm 40f + dồn lực 7f + nối vòng mở quang khuẩu 37f + sweep 58f + đứng yên 47f)
Năng lượng: khá cao
---

## Ý đồ
Quang khuẩu iris thông thường (mục gốc trong bảng thuật ngữ) mở vòng từ điểm bất kỳ, người xem chỉ đọc ra "đổi trang rồi".
Thẻ này hàn nó với match-cut: quang khuẩu phải bung ra từ tâm của một **phần tử hình tròn thật**
ở tiền cảnh, trang mới mọc ra trong vòng có một biểu đồ tròn đúng nối vào cùng vòng tròn đó — người xem thấy
là "vòng tròn của avatar biến thành vòng tròn của biểu đồ", bản thân hình tròn hoàn thành tự sự (người này → dữ liệu của người này).
Đây là dạng hạ cánh của match-cut trong ngữ cảnh UI: không dựa vào trùng hợp bố cục, mà dựa vào ngữ nghĩa tròn đối tròn.
Cùng nhóm "hậu cảnh có mặt sẵn trong tiền cảnh" với ba kiểu xuyên qua, nhưng điểm neo là hình dạng trừu tượng chứ không phải vật chứa.

## Cốt lõi chuyển động
- **Hai cảnh có vòng tròn đồng tâm tuyệt đối là điểm sống còn**: tâm điểm neo ghi chết thành một bộ hằng số (demo: CX=540,
  CY=540, = mép trái dòng bảng xếp hạng + padding + cột thứ hạng + bán kính avatar), avatar, gợn sóng, clip-path circle, vòng tròn cảnh mới,
  mặt đồng hồ chia vạch đều tham chiếu cùng bộ hằng số này — mỗi chỗ tự tính toạ độ thì chắc chắn lệch tâm
- Dẫn mắt nhìn chăm: các dòng còn lại ép xuống ~32% độ sáng, dòng chứa điểm neo được nâng sáng; avatar hai lần xung phóng to +
  hai vòng sáng lan ra (18f / 30f); camera lấy điểm neo làm transform-origin đẩy chậm 3%
  (điểm neo không dịch trên màn hình), 40–47f avatar thu về 0.9 để chuẩn bị
- **Nối vòng = đĩa đặc khoét thành vòng**: ngay lúc mở vòng, độ rộng nét viền của vòng cảnh mới = đường kính (nhìn như
  chính avatar đặc đó), trong 28f bán kính 36→300, nét viền thu về 44px (expo-out),
  màu từ đặc huỳnh quang lùi thành rãnh tối; bán kính quang khuẩu = mép ngoài vòng + một đoạn ease-in tăng tốc mở rộng
  (54–84f thêm 2400px), nên là "vòng tròn chống quang khuẩu ra" — nối vòng nhất định xảy ra trước khi choán cả khung
- Trang cũ cùng lúc lấy điểm neo làm tâm phóng to 1.03→1.22 và làm tối (ease-in), mép ngoài quang khuẩu có một vòng bóng đổ +
  một vòng sáng huỳnh quang chỉ xuất hiện ở đoạn đầu mở vòng — cảnh mới "đè" lên trang cũ
- Sweep của vòng: strokeDasharray = sweep×chu vi, rotate(-90) bắt đầu nét từ đỉnh,
  60–118f khởi chậm đuôi dài tới 87%, số 200px ở giữa đếm đồng bộ theo sweep, ánh sáng mềm ở đầu cung theo đầu nét

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Xung điểm neo | 2 lần scale 1→1.16 + vòng sáng lan hai đợt (bắt đầu 18f / 30f, mỗi đợt 22f) | Không có dẫn mắt nhìn chăm thì lúc mở vòng người xem không tìm ra tâm |
| Nối vòng | Đĩa đặc→vòng: r 36→300, nét viền 72→44px / 28f expo-out | Vòng tròn và quang khuẩu mỗi cái tự lớn thì không đọc ra "avatar biến thành biểu đồ" |
| Quang khuẩu mở rộng | Mép ngoài vòng + 0→2400px / 30f bezier(.62,0,.32,1) | Nhanh hơn 20f thì không đọc ra nối vòng; tâm lệch >10px là lộ ngay |
| Đẩy lùi trang cũ | scale 1.03→1.22 + độ sáng 1→0.45 / 34f ease-in | Trang cũ đứng yên thì cảnh mới như hình dán tròn dán lên trên |
| sweep | 60–118f tới 87%, bezier(.4,0,.12,1), số đếm đồng bộ | Số và sweep lệch nhau đọc thành hai hoạt ảnh; quá nhanh (<40f) thì không đọc ra số đang chạy |
| Kết thúc | Sau khi sweep xong đứng yên 47f (chỉ còn mặt chia vạch xoay chậm 0.06°/f + ánh cung thở) | R1 |

## Lỗi đã gặp
- demo là bảng xếp hạng tuần của brand mẫu dựng thủ công (nền tối xanh lá huỳnh quang; cảnh A bảng xếp hạng nhà sáng tạo → cảnh B vòng mục tiêu ra video tuần này) — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Với tư liệu thật, toạ độ điểm neo đo từ ảnh chụp (devtools/thước) — đo được là hộp phần tử chứ không phải
  tâm hình tròn nhìn thấy; avatar có padding thì lấy tâm vòng tròn của phần nội dung; đo xong render một khung mà không khớp thì chỉnh hằng số,
  đừng tin con số đo lần đầu (cùng tiền lệ tâm khoang chữ A của xuyên qua trong transition-travel)
- Điểm neo tiền cảnh phải là **hình tròn thật**: khối vuông bo góc (border-radius < 50%) làm điểm neo,
  lúc mở vòng lệch dạng vuông-tròn là giả ngay; khi điểm neo trong ảnh chụp thật là khối vuông bo góc, hãy che bằng mảng vá cùng màu rồi đặt hình tròn thật lên
- Ngữ nghĩa phải thành cặp: avatar → dữ liệu cá nhân, icon sản phẩm → chỉ số sản phẩm — tròn đối tròn chỉ là hình,
  "nội dung của vòng tròn này biến thành phần mở rộng của nó" mới là nguyên nhân để match-cut thành lập
- Quy tắc một đường nối một kiểu giống shot-transitions; thẻ này tự mang đoạn biểu đồ lớn dần, cảnh mới trong vòng
  đừng chồng thêm hiệu ứng vào nữa

## Mã tham khảo
demos/transition/circle-match-iris/
(CircleMatchIris.tsx)
