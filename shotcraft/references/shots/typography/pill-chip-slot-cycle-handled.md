---
name: pill-chip-slot-cycle-handled
Mô tả: Trong câu nền trắng "Your `chip` Handled", từ trong viên thuốc tối luân phiên theo bánh xe dọc, chiều rộng viên thuốc co giãn mượt theo nội suy bề rộng chữ đo trước, chữ hai bên bị đẩy ra thu vào tự nhiên, trên dưới viên thuốc lộ mục "ma" xám độ trong suốt 13%
Dùng cho: điểm bán hàng dạng câu "chúng tôi lo giúp bạn ___"; chốt một câu của danh sách tính năng SaaS; nhịp hình chính của phim brand nền sáng
Thời lượng: khoảng 5.0s (150f@30fps: đứng yên → 3 lần chuyển (0.25/0.47/0.69) → đứng yên cuối)
Năng lượng: trung bình (nhịp ba phách ổn định, co giãn chiều rộng là chuyển động liên tục duy nhất)
---

## Ý đồ
Luân phiên ô từ có hai trường phái: để câu né sự thay đổi (bánh xe chiều rộng cố định), hoặc để câu **chấp nhận**
thay đổi (viên thuốc nở rộng, chữ hai bên bị đẩy ra). Thẻ này là loại sau, cái giá là phải tính chiều rộng cho chuẩn,
đổi lại câu đọc lên là sống — "Your" và "Handled" bị đẩy đi, khán giả cảm thấy từ trong viên thuốc
có trọng lượng. Mục "ma" xám lộ ra trên dưới là dấu hiệu thứ hai: nó nói rõ "đây là một danh sách có thể cuộn",
để khán giả kỳ vọng còn từ tiếp theo.

## Cốt lõi chuyển động
- Đo trước chiều rộng: giai đoạn setup dùng `<span>` ẩn đo `offsetWidth` từng từ, mỗi cái cộng 74px padding
  lưu thành `widths[]` (kèm `o.w.length·13` dự phòng, phòng khi setup chưa mount đo không ra)
- Đại lượng vị trí `pos` do 3 cửa sổ cộng dồn: điểm chuyển `[0.25, 0.47, 0.69]`, mỗi cửa sổ 0.12
  (≈18f), easing `E.inOutCubic` — **hai đầu đều chậm**, tương ứng "bánh xe khởi động và dừng ổn định"
- Cột trong `colIn` dịch dọc `-pos·48`px (cao hàng 48 = cao viên thuốc); chiều rộng viên thuốc lấy
  `lerp(frac, widths[ci], widths[ci+1])`, **nội suy trong khung** nên co giãn liên tục,
  chữ `flex:none` hai bên bị bố cục flex đẩy ra tự nhiên
- Mục ma nằm ngoài viên thuốc (trong chipWrap) trên -38px / dưới 58px, lấy chữ của hàng xóm trước sau của `near = round(pos)`,
  theo cuộn dịch nhẹ `(pos-near)·48·0.5` (**thị sai nửa tốc**, chậm hơn từ trong viên thuốc
  một nửa, mới giống "vòng ngoài")
- Độ trong suốt mục ma `0.13 · (0.4 + settle·0.6)`, `settle = 1 - min(1, |pos-near|·3)`
  — nhạt hơn giữa lúc cuộn, rõ nhất khi dừng
- Mỗi hàng là cấu trúc hai đoạn emoji + từ (emoji 18px, từ 700 22px chữ trắng),
  viên thuốc nền `#1a1c24` + bóng đổ `0 8px 24px rgba(20,22,40,.22)` + `overflow:hidden`

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Danh sách từ | 4 từ + emoji (Shots/Camera/Sound/Renders — brand mẫu lo trọn cảnh quay/đường máy/âm thanh/render), 3 lần chuyển | Chênh dài ngắn của từ quyết định cảm giác độ đẩy: demo ngắn nhất 5 chữ cái dài nhất 7 chữ cái; chênh >2 lần viên thuốc nhảy quá mạnh, trọng tâm câu văng trái phải |
| Điểm chuyển | `[0.25, 0.47, 0.69]`, cửa sổ 0.12 (≈18f) | Giữa các đoạn khoảng 0.10 (≈15f) đứng yên để đọc từ; đứng yên trước 0.25 lúc đầu để khán giả nhận ra mẫu câu trước |
| Easing | `E.inOutCubic` | Hai đầu chậm mới giống bánh xe khởi động dừng; outCubic (chỉ chậm sau) đọc thành bị ném lên, chiều rộng viên thuốc cũng nhảy đột ngột theo |
| Viên thuốc | Cao 48px, bo góc 99, `#1a1c24`, rộng = bề rộng chữ + 74 | +74 là padding trái phải + chỗ emoji; <50 từ sát mép, >100 viên thuốc béo thành nút |
| Mục ma | Trên -38 / dưới 58px, độ trong suốt cơ bản 0.13 | 0.13 là điểm ngọt của "thấy được nhưng không tranh"; >0.25 đọc thành ba hàng chữ song song, không phải ma; bỏ đi thì không còn gợi ý danh sách |
| Thị sai mục ma | `(pos-near)·48·0.5` (nửa tốc) | Nửa tốc là nguồn của cảm giác lập thể "vòng ngoài xa hơn"; cùng tốc thì ba hàng như một khối trượt, mục ma mất ý nghĩa |
| Cỡ chữ câu | Hai bên 30px/800, trong viên thuốc 22px/700 | Trong viên thuốc nhỏ hơn câu là thứ bậc đúng (huy hiệu bám vào câu); bằng nhau hoặc lớn hơn thì đọc thành hai tiêu đề tranh nhau |
| Phối màu | Nền `#fbfbfd`, câu `#15171d`, chữ trắng trong viên thuốc | Nền sáng + một khối tối duy nhất là chứng minh thư của thẻ này; bản nền tối làm viên thuốc biến mất, phải phối lại cả bộ |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ — tham số là điểm khởi đầu để chỉnh chứ không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- **Chiều rộng dựa vào `offsetWidth` đo thực khi setup**: font chưa tải xong thì đo được là bề rộng của
  font dự phòng, viên thuốc sẽ hẹp hoặc rộng — khi chuyển phải đảm bảo webfont sẵn sàng rồi mới đo, hoặc đổi sang
  canvas ngoài màn hình `measureText`; chỗ dự phòng `length·13` chỉ đảm bảo không sập, không đảm bảo chuẩn
- Chênh độ dài từ phải khống chế trong 2 lần: chiều rộng tự thích ứng vừa là điểm bán vừa là rủi ro của thẻ này,
  bước nhảy 5→8 chữ cái (như `Sales`→`Workflow`) đã là giới hạn chấp nhận được, lớn hơn nữa câu văng hai bên chói mắt
- Chữ hai bên phải `flex:none`: nếu không flex sẽ đi nén chúng thay vì di chuyển chúng,
  "đẩy ra" thành "chữ bị ép dẹt"
- Chữ của mục ma lấy hàng xóm của `round(pos)`, nên ở giữa chính lúc chuyển (pos=x.5) sẽ
  **nhảy chữ một lần** — xảy ra khi bị `settle` ép xuống nhạt nhất, mắt thường gần như không thấy; nhưng nếu chỉnh
  độ trong suốt lên 0.25+ thì cú nhảy này sẽ lộ ra
- Emoji ở các nền tảng có bề rộng glyph khác nhau (nhất là `⚙️` có variation selector), sẽ làm bề rộng đo thực
  trôi vài pixel; thực chiến nên đổi sang icon đơn sắc của chính dự án, đừng phụ thuộc emoji hệ thống
- Phân công với vertical-word-roll-blur-cycle: thẻ kia chiều rộng cố định, từ trần, có blur cuộn trục
  (từ là thành phần câu), thẻ này chiều rộng tự thích ứng, viên thuốc tối, có mục ma (từ là huy hiệu) —
  cùng phim chỉ giữ một; về âm thanh ba lần dừng là ba điểm nhịp, phối tiếng công tắc nhẹ/viên thuốc khớp vào,
  bắn liên tiếp xen kẽ hai mẫu, kỷ luật phối xem sound-design.md

## Mã tham khảo
demos/typography/pill-chip-slot-cycle-handled/
(PillChipSlotCycleHandled.tsx)
