---
name: ui-strip-away-outro
Mô tả: Kết thúc kiểu trừ: sau khi bấm Publish, toàn bộ UI trình chỉnh sửa từ ngoại vi đến trung tâm bốc hơi từng lớp lệch nhịp, trên nền đen chỉ còn lại nút đó trượt tới tâm màn hình phóng to, nút mờ đi rồi trao gậy cho chữ hiệu chốt bản
Dùng cho: outro mang ngữ nghĩa "phát hành/hoàn thành"; kết thúc sản phẩm muốn nói "sau một cú bấm mọi độ phức tạp biến mất"
Thời lượng: ~4.8s (144f: con trỏ vào vị trí 34f → bốc hơi ~40f → nút độc chiếm → chữ hiệu nhận gậy → chữ hiệu hold ≥1s)
Năng lượng: trung bình (đoạn trước thao tác yên tĩnh, đoạn giữa rút lui liên tục, không có xung kích tức thời)
---

## Ý đồ
Các phần kết trong thư viện đều là "phép cộng": outro-group-photo-launch là phần tử bay tới chụp ảnh tập thể, logo
sting là giữ yên rồi easter egg. Thẻ này là con đường "phép trừ" duy nhất: bấm một cái kích nổ toàn UI rút lui,
cảnh đen chỉ chừa tiêu điểm ngữ nghĩa (nút bị bấm), dịch "phát hành = độ phức tạp về không" thành
mạch kể chuyển động. Có hai điểm sống còn: **bốc hơi phải có trật tự**: từ ngoại vi đến trung tâm mỗi 4f một lớp,
mỗi lớp mang dịch chuyển có hướng (mỗi lớp tản ra ngoài khung theo hướng riêng), lộn xộn hoặc tắt đồng loạt cùng frame đọc thành sự cố mất điện;
**nút là kẻ sống sót duy nhất và phải di chuyển**: trong lúc bốc hơi từ góc thanh công cụ trượt tới tâm màn hình
phóng to 1.5 lần, quầng trắng tăng theo cảnh đen, hoàn thành việc nâng cấp từ "điều khiển UI" lên "nhân vật chính của nghi lễ",
cuối cùng mờ đi trao cảnh đen cho chữ hiệu.

## Cốt lõi chuyển động
- 6 lớp bốc hơi: sidebar→bảng thuộc tính→thẻ canvas→hai đầu thanh công cụ→đáy canvas→giữa thanh công cụ,
  sau khi bấm +4f bắt đầu mỗi 4f một lớp; mỗi lớp STRIP_DUR 14f, Easing.in(quad)
  rời cảnh tăng tốc, fade + dịch chuyển có hướng + blur bốc hơi 0→7px (sidebar −140,0 / bảng −90,20 /
  hai đầu thanh công cụ ∓80,−60 / đáy canvas 0,40 / giữa thanh công cụ 0,−50)
- 4 thẻ trong canvas lại lệch nhịp 3f mỗi thẻ, dịch chuyển trái phải luân phiên (±70px): cả khối biến mất đồng loạt
  đọc thành layer bị xoá, vỡ ra rồi đi mới là "bốc hơi"
- Nền ép đen: theo lớp đáy canvas bốc hơi (từ +20f trong 20f) nền xám → #111110
- Nút: bấm bằng xung nén spring(damping 12, stiffness 220); trong lúc bốc hơi
  vị trí/kích thước nội suy trượt tới tâm màn hình (18f, inOut cubic), scale ×1.5, quầng trắng
  30→70px tăng theo cảnh đen; từ +52f mờ đi 12f
- Chữ hiệu nhận gậy: +62f spring(damping 14, stiffness 90) mờ hiện +
  scale 86%→100%, cảnh đen chốt bản
- Con trỏ trong 10f sau khi bấm thì mờ đi: nhân vật chính đổi người, con trỏ phải rút

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Lệch nhịp giữa các lớp | 4f × 6 lớp | Tắt đồng loạt cùng frame đọc thành mất điện; >8f kéo thành phá dỡ chậm, mất nghi lễ |
| Thời lượng một lớp | 14f, ease-in tăng tốc | Rời cảnh bằng ease-out đọc thành "bay đi" không đọc thành "bốc hơi"; >20f dính |
| Thứ tự bốc hơi | ngoại vi → trung tâm, lớp chứa nút đi cuối | Trung tâm trống trước đọc thành lỗi; lớp nút đi trước thì cả thẻ sụp |
| Biên độ dịch chuyển | 50–140px, mỗi hướng ra ngoài khung | Không dịch chuyển chỉ fade đọc thành chỉnh độ trong suốt; cùng hướng đọc thành dịch chuyển cả màn hình |
| Nút di chuyển | 18f trượt tới tâm màn hình + scale ×1.5 + quầng sáng tăng | Không di chuyển thì trên cảnh đen là một nút nhỏ ở góc, đọc thành xoá sót; thứ tự di chuyển trước rồi tắt không được đảo |
| Chữ hiệu nhận gậy | vào ~10f sau khi nút mờ đi, spring chốt bản | Cùng màn hình với nút thì tranh cảnh; khoảng trống cảnh đen >20f giống chiếu xong |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Phân công với outro-group-photo-launch: ảnh gia đình là cảnh cuối đỉnh điểm kiểu "phép cộng" (sản phẩm đa tính năng
  toàn bộ chào khán giả), thẻ này là kết thúc kiểu "phép trừ" (ngữ nghĩa một động tác, càng đi càng yên): chọn một theo
  khí chất sản phẩm, cùng một video không được kết hai lần
- Mỗi lớp bốc hơi phải là **khối UI trọn vẹn về ngữ nghĩa** (sidebar/bảng/thanh công cụ), cắt lớp theo
  vùng pixel thì lúc lệch nhịp sẽ lộ trạng thái khuyết cấu trúc bất hợp lý
- Nút di chuyển suốt quá trình zIndex đè lên trên cùng: bất kỳ lớp bốc hơi nào bay qua trước nút đều lộ tẩy
- Động tác kích hoạt phải mang ngữ nghĩa "kết thúc" (Publish/Ship/Done); dùng Save hay xác nhận thường để kích hoạt bốc hơi toàn UI thì ngữ nghĩa không xứng với quy mô
- Thực chiến nút dùng màu nhấn thương hiệu (phim gốc là xanh Framer), demo dùng màu nhấn chàm giữ chỗ
  : tương phản của nút và quầng sáng trên cảnh đen là vầng hào quang của nhân vật chính, màu yếu thì nâng cấp thất bại

## Mã tham khảo
demos/outro/ui-strip-away-outro/
(UiStripAwayOutro.tsx)
Nguồn phim gốc: framer-ai 33–36.5s
