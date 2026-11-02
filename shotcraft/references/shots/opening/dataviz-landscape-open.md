---
name: dataviz-landscape-open
Mô tả: Mở đầu địa cảnh chùm dòng chảy nền tối — nhiều dòng đổ về thân chính, nhãn ID hư cấu nổi trên các đường, camera bay chậm với độ sâu trường ảnh lớn
Dùng cho: Mở đầu trừu tượng tầm thương hiệu (ẩn dụ "vũ trụ dữ liệu"), nối vào đoạn sản phẩm nền sáng hoặc wordmark; phân công với glow-flyline-moves: thẻ kia là tự sự nối dây giữa các thẻ trong một đoạn, thẻ này là địa cảnh toàn khung chuyên dùng cho mở đầu
Thời lượng: 5–8s (đoạn không khí mở đầu, mỗi video ≤1 lần; demo 180f)
Năng lượng: thấp mở, leo chậm (vị trí khởi đầu, chừa chỗ cho các cảnh sau leo thang)
Nhãn: data, camera
---

## Ý đồ
Đây là thể loại mở đầu tầm thương hiệu được kiểm chứng từ phần mở đầu video phát hành của Linear Releases: quay thế giới dữ liệu
đằng sau sản phẩm thành một **địa cảnh nền tối** — chùm dòng chảy từ chiều sâu khung hình đổ về một thân chính ("vô số
workflow hợp thành một sản phẩm" như ẩn dụ), cảm giác thật đến từ ba thứ: ① nhãn ID issue/công việc hư cấu
nổi trên đường (demo dùng số cảnh + tên chuyển động máy của brand mẫu: mỗi dòng nhánh là một cảnh quay, hợp thành một video thành phẩm) (khán giả nhận ra "đây là thứ mình thấy mỗi ngày");
② độ sâu trường ảnh lớn — cận cảnh mờ lớn
trôi qua, trung cảnh nhãn rõ đọc được, viễn cảnh nhạt dần, ba tầng chiều sâu khiến SVG phẳng đọc thành không gian;
③ camera bay chậm và đều — đây là đoạn không khí chứ không phải đoạn phô diễn, cảm giác tốc độ để dành cho các cảnh sau.
Căn cứ hợp lệ của UI dựng tay: đây không phải cảnh phục chế (trang gốc không tồn tại hình này), theo bản sửa của
triết lý cốt lõi 1 thì đi theo ngưỡng chất lượng + độ rõ biểu đạt.

## Các pha chuyển động
| Pha | Đoạn frame (@30fps tham khảo, demo 180f) | Nội dung |
|------|------|------|
| 1 Mọc | f0–70 | Thân chính draw-on từ gần ra xa lao về điểm tụ (36f out-cubic, điểm sáng đầu bút), các nhánh từ ngoài khung so le 4–6f mọc ra, đổ vào theo tiếp tuyến |
| 2 Bay qua | f0–180 | Camera bay thấp dọc lòng sông + trôi ngang chậm (gối lên pha mọc), nhãn f44–96 dựng lên so le không đều, xung sáng trên các đường đã mọc xong chảy về điểm hội tụ |
| 3 Trao nhịp | f104–180 | Nhãn ngừng thêm mới; điểm tụ sáng lên một quầng màu nhấn, trên bầu trời rơi một dòng tiêu đề lớn; camera giảm tốc bezier dừng êm, hold ≥30f |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Quy mô chùm đường | 8–14 nhánh đổ vào 1 thân chính (demo 11 nhánh, gồm 1 nhánh cận cảnh lướt sát ống kính) | quá ~16 nhánh đọc thành screensaver/template công nghệ; thân chính phải duy nhất (nguyên tắc một nhân vật chính phiên bản địa cảnh) |
| Phép chiếu địa cảnh | Đường vẽ trên mặt phẳng đất phối cảnh thật: chiếu lỗ kim `sx = 960 + F·(X−camX)/Z'`, `sy = đường chân trời + F·camH/Z'`, F 1100, camera cao 220, đường chân trời 0.39 chiều cao khung | SVG phẳng trôi ngang phải tự chắp ba tầng thị sai; phép chiếu thật thì gần to xa nhỏ, thị sai, hội tụ đều có sẵn |
| Tô-pô hội lưu | Nhánh đổ vào thân chính theo tiếp tuyến bezier (tiếp tuyến tại điểm vào = tiếp tuyến thân chính), hướng thân chính để điểm tụ rơi ở 1/3 phải khung hình | cắt vuông góc đọc thành sơ đồ mạch điện chứ không phải thủy hệ; điểm tụ ở giữa thì bố cục cứng đơ |
| Độ sâu trường ảnh | Chia tầng từng đoạn theo độ sâu chiếu: Z' <~1000 vào tầng mờ (blur 11px, bề rộng nét ×1.3), trung cảnh sắc nét, Z' >2600 trở đi sương hóa nhạt đi; bề rộng nét = bề rộng thế giới·F/Z' | cận cảnh không mờ thì đọc thành bản vẽ khung dây; viễn cảnh không sương hóa thì chen thành một mảng sáng ở đường chân trời |
| Camera bay qua | Tiến 950 đơn vị thế giới / 180f, bezier(0.3,0.3,0.55,1): vừa mở đầu đã đang bay, đoạn cuối giảm tốc dừng êm; chồng trôi ngang −140→110 | nhanh thì thành cảnh rượt đuổi (đó là việc của crash-zoom); chỉ đẩy tiến không trôi ngang thì lệch gần-xa yếu |
| Vẽ đoạn đường | Mỗi đường lấy mẫu cách đều theo độ dài cung rồi vẽ từng đoạn (bề rộng/độ trong suốt từng đoạn), **đầu mút butt** | đầu mút round trên đường bán trong suốt chồng một vòng ở mỗi mối nối, cả đường đọc thành chuỗi hạt |
| Cảm giác chảy | Sau khi mọc xong, xung sáng đỉnh hẹp dọc đường trôi chậm về điểm hội tụ, chỉ hiện ở trung–viễn cảnh (đoạn gần trên màn rất dài, sáng tối từng đoạn đọc thành bậc thang) | hết pha mọc mà không có phần tử chảy thì nửa sau thoái hóa thành "bay qua bản đồ lộ trình" chứ không phải "dòng dữ liệu" |
| Nhãn | 5–9 nhãn ở trung cảnh (demo 6): ghim vuông màu nhấn cắm trên đường + cột đứng ngắn + viên thuốc ID đơn cách, phóng theo phối cảnh 1500/Z' (kẹp 0.7–1.7); vẽ xa trước, gần sau | **chiều cao cột đứng trong thế giới phải thấp hơn nhiều so với chiều cao camera** — cột cao ≈ camera thì mọi nhãn đều chiếu lên đường chân trời chen thành một hàng; vị trí phải chiếu từng frame kiểm tra hai đầu đầu–cuối đều không chồng |
| Nhịp mọc | Thân chính 30–40f out-cubic đi trước, mỗi nhánh so le 3–6f | tất cả mọc cùng frame thì đọc thành hoạt ảnh loading |
| Kết thúc | ≥15f trước frame trao nhịp nhãn ngừng thêm mới, camera giảm tốc không phanh gấp; tiêu đề (tiêu đề phụ + hai dòng 108px) nhô lên từng từ | phanh gấp ở đoạn không khí là một cú khựng nhìn thấy được (cùng nguồn với tiền lệ hội tụ của glow-orb) |

## Lỗi đã gặp
- Nguồn tham khảo: phần mở đầu của Linear Releases (vòng tiến hóa #3 breakdown #7), mẫu đơn lẻ
  — tham số cho khoảng chứ không đặt giáo điều, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Đừng dùng lẫn với glow-flyline-moves ở các đoạn liền kề: cả hai thẻ đều là "đường phát sáng nền tối",
  xuất hiện sát nhau sẽ đọc thành cả video chỉ có một chiêu; cùng video mà cần dùng cả hai thì giữa chúng cách ≥2 cảnh nền sáng
- Chi phí vào/ra nền tối giống thẻ glow: nối vào đoạn sản phẩm nền sáng thì dùng họ shot-transitions giấu cắt làm đệm,
  đừng cắt thẳng sáng tối
- Đường trắng tinh sáng hết cỡ sẽ nhòe thành mạng nhện — độ sáng phải kéo giãn theo tầng (xem bảng thông số), trung cảnh mới là tầng nhân vật chính;
  thân chính/nhánh thêm 1–2px vầng sáng nhẹ (soft glow) để tạo không khí "đường phát sáng", hoàn toàn không có vầng sáng thì đọc thành khung dây (nằm trong phạm vi cho phép hiệu ứng sáng một điểm của Q4)
- Cỡ chữ nhãn ở khổ hình đích phải ≥18px tương đương, nếu không "đọc được" biến thành nhiễu trang trí (cùng nguồn với Q6)
- Âm thanh: trải riser/nền pad tần số thấp, nhãn nổi lên không gõ điểm từng cái (hàng loạt thì không phát tiếng từng cái,
  cùng nguồn với S2); frame trao nhịp một lần whoosh/impact giao cho cảnh sau

## Mã tham khảo
demos/opening/dataviz-landscape-open/
(DatavizLandscapeOpen.tsx)
