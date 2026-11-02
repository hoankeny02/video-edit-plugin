---
name: marker-underline-title
Mô tả: Sau khi tiêu đề lớn dừng, dưới từ khoá một nét gạch chân bút dạ vẽ nhanh từ trái sang phải — nét thay đổi bề rộng, mép xù xì, hơi chếch lên theo thế chữ nghiêng, sát đáy chữ
Dùng cho: nhấn một từ khoá trong tiêu đề (new/free/AI…); tông brand có cảm giác viết tay/chất người; nhấn kiểu chú thích trong phần thân
Thời lượng: bắt đầu vẽ 4~8f sau khi tiêu đề dừng, gạch 8–12f, tổng 1–1.5s
Năng lượng: thấp (một nét điểm nhãn, không tranh sân khấu của tiêu đề)
---

## Ý đồ
Trong tiêu đề chữ in đột nhiên xuất hiện một nét bút dạ vẽ tay, dùng tương phản chất liệu để nhấc một từ ra khỏi
dàn trang — như người cầm bút khoanh điểm quan trọng trên poster. Điểm sống còn có ba: **nhanh**
(8–12f một nét liền mạch, chậm thì đọc thành thanh tải), **gần** (sát đáy chữ, xa thì
đọc thành đường phân cách chứ không phải nhấn), **theo thế chữ** (gạch chân dưới từ nghiêng phải trái thấp phải cao
hơi chếch lên — vẽ ngược hướng nghiêng là lỗi dễ mắc nhất và giả ngay từ cái nhìn đầu, án lệ xem Lỗi đã gặp).

## Cốt lõi chuyển động
- SVG path vẽ nét (strokeDashoffset hoặc cửa sổ cắt), từ trái sang phải 8–12f,
  ease-out hơi chậm ở cuối (đầu nhanh cuối hơi chậm = sức tay)
- Hình nét: đường dẫn thay đổi bề rộng (giữa rộng nhất), mép xù xì (nhiễu nhẹ làm loạn/texture
  cọ thô), hai đầu hơi mảnh = hạ bút và nhấc bút
- Vị trí: sát đáy chữ (bottom lệch ≈ -0.1em), trục giữa hơi chếch lên theo thế chữ nghiêng
- Thời điểm: tiêu đề hoàn toàn dừng rồi +4~8f mới bắt đầu vẽ — gạch chân là "nhấn sau khi xem xong tiêu đề",
  cùng động với tiêu đề thì tranh sân khấu
- Chất cảm (demo): nét bút đi qua một bộ lọc bút khô tất định — feTurbulence tần số thấp làm dịch (1.8px) tạo mép xù xì,
  nhiễu tần số cao kéo dài theo hướng bút cắt ngưỡng tạo vệt trắng vụn; mực tông ấm gần đen multiply vào mặt giấy
- Demo xuất `MARKER_UNDERLINE_TITLE_DURATION = 75`: tiêu đề hai dòng so le 22f dừng → f32–42 gạch → đứng yên 33f

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Thời lượng gạch | 10f (nhịp đo thực của phim gốc; bản 14f bị chê hơi chậm) | >14f đọc thành thanh tiến độ; <6f không thấy hướng nét bút |
| Khoảng cách tới đáy chữ | ≈-0.1em (từ -40 thu về -20@1080p mới sát thế chữ) | Xa đọc thành đường phân cách; chạm vào phần đuôi chữ dưới đáy lại rối |
| Hướng nghiêng | Trái thấp phải cao hơi chếch lên (theo chữ nghiêng) | **Vẽ ngược (trái cao phải thấp) giả ngay** — án lệ phải làm lại |
| Bề rộng nét | Giữa ~0.12em, hai đầu ~0.6x | Đều nhau đọc thành đường máy; chênh >2x đọc thành thư pháp |
| Độ xù xì | Nhiễu nhẹ ở mép | Quá thô đọc thành lỗi; hoàn toàn mịn đọc thành CSS border |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Trùng lĩnh vực với draw-svg-trace (cố ý tách thành hai thẻ): thẻ kia là vẽ nét
  SVG đa dụng (icon/minh hoạ/mọi nét vẽ); thẻ này chuyên làm chất bút dạ **nhấn chữ**
  (đổi bề rộng + xù xì + theo thế chữ), muốn vẽ nét đồ hoạ thì dùng thẻ kia
- Án lệ hướng nghiêng: v1 trái cao phải thấp bị bước đối chiếu bắt được — hướng nghiêng gạch chân phải theo thế chữ,
  chữ thẳng thì ngang rung nhẹ
- Khoảng cách còn lại: phim gốc (notion-ai) đầu bút có vệt trắng hạt vụn hơn, thực chiến có thể thêm
  hạt nhiễu cọ mịn hơn

## Mã tham khảo
demos/typography/marker-underline-title/
(MarkerUnderlineTitle.tsx)
Nguồn video gốc: notion-ai.mp4
