---
name: glass-pill-dictation-typing
Mô tả: Một viên thuốc kính bề rộng cố định bật ra hơi lớn khoảng 1.25 lần rồi hạ chậm vào vị trí, bên trong trải một lớp ánh ấm màu nhấn nhạt bên trái đậm bên phải; con trỏ đi trước, sau đó gõ câu đọc chính tả đều đều, ánh sáng (cùng ánh môi trường phía sau viên thuốc) dần lui theo tiến độ gõ, kết thúc thành một thanh kính mờ trung tính
Dùng cho: Xuất hiện của ô nhập giọng nói/AI; cảnh quay gợi ý tương tác "nói chuyện với nó"; một nhịp chuyển tiếp yên tĩnh giữa các đoạn năng lượng cao
Thời lượng: khoảng 3.3s (100f@30fps)
Năng lượng: thấp (nhịp yên tĩnh nhất cả video, chỉ có ánh sáng đang lui)
---

## Ý đồ
Dùng "ánh sáng tắt theo việc nhập" kể một chuyện rất nhỏ: lúc chờ lệnh nó đang phát sáng (đợi bạn nói), bạn vừa mở miệng
nó nhường ánh sáng cho chữ. Trong 3.3s chỉ làm ba việc — bật ra, gõ chữ, ánh sáng lui. Bất kỳ động tác thừa nào
(nảy, đổi màu, hoạt ảnh icon) cũng sẽ khiến nhịp này không còn là dấu lặng.

## Cốt lõi chuyển động
- Viên thuốc 1240×132, bo góc 66, `padding: 0 20px 0 58px`, **bề rộng cố định** (không co giãn theo việc gõ);
  chữ đọc chính tả 56px, đầu phải là nút sóng âm tròn 92px
- Vào cảnh `scale 1.25→1`, snappy (ease-out mạnh) 20f; opacity 2f đầu đã đầy — "có mặt" trước rồi mới hạ vào vị trí;
  14f trước khi vào vị trí kèm làm mờ độ sâu trường ảnh 6px→0 (đoạn phóng đại đọc thành "gần ống kính hơn")
- Chất liệu: `backdrop-filter: blur(26px) saturate(1.3)` kính mờ thật (đốm sáng màu ấm phía sau bị nó làm nhòe ra),
  gradient thể tích trắng trên sáng dưới tối + viền trắng 1.5px + đường highlight hai đầu mép trên mờ dần + viền tối trong mép đáy + bóng hạ cánh ấm hai lớp
- Ánh sáng màu nhấn nhúng bên trong: `linear-gradient(90deg, α0 → α.18 @38% → α.62 @78% → màu mơ α.95 @100%)` trái nhạt phải đậm,
  thêm một mảng highlight chồng screen ở góc phải dưới — ánh sáng ở **bên trong** viên thuốc
- Gõ chữ: con trỏ f2 đi trước, ký tự từ f8 đều 2f/chữ trải xong 28 chữ; con trỏ f66–74 rút đi
- Ánh sáng tắt `g = 1 − smooth(f10→f72)`, cùng cửa sổ với gõ chữ; `g` đồng thời điều khiển bốn chỗ: gradient bên trong viên thuốc, "mặt trời" ấm phía sau viên thuốc,
  phản chiếu mặt đất dưới viên thuốc, nút sóng âm (đặc màu ấm → viền trung tính), ánh tràn ngoài `60g px`
- Sóng âm 5 thanh dọc chiều cao cơ sở `[30,16,24,13,20]` (trái cao phải thấp), chồng thở cực nhẹ `±2.4·sin(f·0.5 + i·1.7)`

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Bề rộng cố định của viên thuốc | 1240px (≈1.8 lần bề rộng cả câu) | **bề rộng cố định là then chốt**: co giãn theo chữ sẽ đọc thành chip chứ không phải thanh nhập |
| Scale vào cảnh | scale 1.25→1, snappy 20f | 1.25 lần là lượng "từ trước mặt khán giả hạ lui về"; 1.5 lần thành popup pop |
| Thời gian opacity | 2f đầu nhảy đầy (sớm hơn lúc scale hạ vào vị trí) | mờ vào đồng bộ sẽ khiến nó như "dần dần xuất hiện", mất cái cảm giác thực nhẹ nhàng đó |
| Ánh sáng nhúng | 90deg, 0 → .18@38% → .62@78% → .95@100% | ánh sáng phải ở bên trong viên thuốc; đổi thành glow ngoài thì thành "đợi thông báo" chứ không phải "đợi nhập" |
| Gõ chữ | 28 ký tự, từ f8 2f/chữ đều | thêm ease thì đọc thành "có người đang do dự"; đọc chính tả là đều |
| Ánh sáng tắt | 1 → 0, f10→f72 smooth | cùng cửa sổ với gõ chữ là nhân quả duy nhất của cả video: ánh sáng nhường chỗ cho chữ |
| Ánh môi trường đi theo | ánh ấm phía sau 0.15+0.6g, phản chiếu mặt đất 0.22g | chỉ tắt viên thuốc mà môi trường không đổi thì trong cảnh sáng "ánh lui" đọc không ra |
| Thanh dọc sóng âm | 5 thanh, ±2.4px | biên độ đến 6px thành trạng thái hoạt động "đang ghi âm", mâu thuẫn với "chờ lệnh" |
| Con trỏ | f2 đi trước, f66–74 rút | con trỏ xuất hiện trước chữ là tín hiệu "ô nhập đã sẵn sàng" |

## Lỗi đã gặp
- backdrop-filter chỉ làm nhòe lớp **phía sau** nó: đốm sáng màu ấm phải đặt dưới viên thuốc (trong cùng một stacking context vẽ trước),
  đốm sáng cách viên thuốc quá xa thì kính mờ nhìn như một tấm bảng trắng phẳng
- Trong cảnh sáng tương phản sáng tối của ánh sáng nhỏ hơn nhiều so với nền tối: ánh sáng nhúng phải cho độ bão hòa màu mơ .95, và để ánh môi trường phía sau cùng lui, nếu không "ánh lui" không thành lập;
  muốn làm bản nền tối thì đổi sân khấu về gần đen, hạ độ bão hòa màu ánh sáng là được, đường cong không cần đổi
- Thanh dọc sóng âm là thở liên tục (không do g điều khiển), chiều cao frame đầu cuối khác nhau — dùng làm tư liệu loop thì chỉnh tần số thành bội số nguyên của 2π/thời lượng
- Tiến độ gõ `floor(p·len + 1e-6)`, cái epsilon đó là để ngăn ký tự cuối tại điểm nguyên không xuất hiện do sai số dấu phẩy động, đừng xóa
- Hai biến WARM / APRICOT là màu thương hiệu dùng chung cho ánh nhúng, ánh tràn ngoài, ánh môi trường, nút, đổi dự án chỉ đổi hai cái này
- Độ dài câu đổi thì phải đồng thời chỉnh bề rộng cố định của viên thuốc (giữ ≈ 1.8–2 lần bề rộng câu) và cửa sổ gõ chữ

## Mã tham khảo
demos/interaction/glass-pill-dictation-typing/
(GlassPillDictationTyping.tsx)
