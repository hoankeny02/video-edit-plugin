---
name: white-flash-logo-simplify-cut
Mô tả: Wordmark nhiều màu chất kim loại lỏng đứng yên chảy sáng, dồn lực xong từ tâm chữ nổ ra một nhát trắng loé quá sáng, khi độ phơi sáng hạ xuống thì cùng vị trí đã là wordmark phẳng — một lần loé trắng hoàn tất hạ chiều chất liệu
Dùng cho: Kết đoạn thương hiệu (diễn giải hoa lệ → định trang sạch sẽ); nhịp chuyển cảnh đổi cảm xúc từ phô diễn sang tuyên bố chính thức
Thời lượng: khoảng 4s (120f@30fps; biểu diễn 0–34f · dồn lực 34–46f · xung trắng 44–54f · phơi sáng hạ 54–76f · khoá 72–96f · hold đến 120f)
Năng lượng: khá cao (một nhát nhấn kiểu xung, trước sau đều là cảnh tĩnh)
---

## Ý đồ
Trước hết cho đủ hoa lệ (kim loại lỏng ánh cầu vồng chảy trên mặt chữ, một vệt sáng chéo quét qua), rồi dùng một nhát trắng loé "tinh lọc" nó thành wordmark phẳng đơn sắc — người xem đọc ra "biểu diễn kết thúc, đây là hình ảnh chính thức của nó". Hạ chiều là tu từ: từ chất liệu cảm tính chuyển sang nhận diện lý tính. Hai bản cùng cỡ chữ cùng vị trí, đọc thành "cùng một wordmark được tinh lọc", chứ không phải đổi một tấm hình.

## Cốt lõi chuyển động
- Lớp lỏng (wordmark demo là wordmark của brand mẫu, font wordmark 190px độ đậm 700, toàn chữ thường, tâm y=500): một span chồng bốn lớp nền và tất cả `background-clip:text` —
  ① màu nền cầu vồng `background-size:300%` mỗi khung chảy chậm 1.1% ② khối dọc (đỉnh sáng đáy tối) ③ dải phản chiếu mạ crôm ở eo chữ ④ vệt sáng chéo
  6–34f quét qua một lần (Q4: chỉ cho nhân vật chính một lần, cắt vào trong hình chữ); dưới chữ bloom cùng màu (blur 38px) + phản chiếu lật trên mặt đất (0.22, mask mờ dần); cả khung 0–44f đẩy chậm 1→1.035
- Dồn lực 34–46f (EASE.exit càng lúc càng nhanh): wordmark brightness 1→1.7, bloom mạnh lên; một vệt loá biến dạng ngang kéo ra từ tâm chữ (quầng sáng rộng mềm + lõi sáng mảnh 4px, hai đầu lõi mờ dần)
- Xung trắng 44–50f: khối trắng xuyên tâm từ tâm chữ choán kín cả màn hình (bán kính 80→1580px, ease-in bậc hai, 3 khung sau mắt thường thấy nuốt wordmark); 50–54f trắng thuần hold (chỗ thở), và đổi cảnh ở 50f khi toàn trắng
- Phơi sáng hạ 54–76f: lớp trắng 1→0 (quint-out, trước nhanh sau chậm, như mắt thích nghi với ánh sáng mạnh) — wordmark phẳng bên dưới đã vào vị trí từ lâu, chỉ làm thu hội tụ lấy nét 1.03→1
- Khoá: đường ngắn màu hổ phách 96px vẽ từ giữa 72–86f, logo brand mẫu phía trên wordmark vẽ nét 74–96f (khung ngắm mở ra trước, vát chéo hổ phách vạch vào sau), câu ngắn thương hiệu (PITCH) từng chữ trồi lên (từ 78f); 96–120f đẩy tới cực chậm 1→1.01

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Cửa sổ xung trắng | 44–50f xuyên tâm choán kín (t² ease-in) + 50–54f trắng thuần | Xung trắng phải "vào nhanh"; cả màn hình fade vào đều đọc thành cắt mềm, nổ ra từ tâm chữ mới đọc thành "chữ đang phát sáng quá sáng" |
| Dồn lực | 34–46f, brightness ×1.7 + loá ngang | Cắt dồn lực thì trắng loé không có báo trước, như rớt khung; thêm box-shadow cho lõi loá sẽ có một vòng viền tối (đo thực tế) |
| Phơi sáng hạ | 54–76f, lớp trắng quint-out rút đi | Dùng wordmark phẳng fade vào thay cho hạ sẽ xuất hiện động tác thứ hai "trên nền trắng nổi ra một chữ"; để hạ làm wordmark "vẫn luôn ở đó" |
| Vào của bản phẳng | 1.03→1 (snappy, 52–78f) | >1.06 đọc thành wordmark bật ra; đồng thời làm fade vào thì chồng với phơi sáng hạ thành hai lần để lộ |
| Cỡ wordmark | Bản lỏng / bản phẳng cùng 190px, cùng tâm (wordmark 15 ký tự theo bề rộng khung mà ép cỡ chữ; từ ngắn 4 chữ cái có thể lên 300px) | Hai bản khác vị trí hoặc cỡ chữ, đọc thành thay áo không thay người |
| Hằng số thương hiệu | `PAPER` / `FLAT_INK` / `FLAT_ACCENT` (định nghĩa ở đầu khối; demo đã thu nạp thành giấy dựng / mực phim trường / hổ phách của brand mẫu) | Đổi sang màu thương hiệu dự án là xong thu nạp; ánh cầu vồng của lớp lỏng thường giữ lại (nó là "biểu diễn" không phải thương hiệu); logo chỉ xuất hiện ở đoạn phẳng, không đặt chất liệu lỏng (quy chuẩn thương hiệu cấm gradient/phát sáng) |

## Lỗi đã gặp
- Đổi cảnh xảy ra ở khung toàn trắng 50f (nền tối và mặt giấy chọn một để render), lớp trắng không được rút trước 50f — nếu không hai cảnh cùng thấy được
- `WORD` = `BRAND.name` (demo gốc 15 ký tự), đổi từ cần đồng bộ chỉnh cỡ chữ `FS`; lớp lỏng / bloom / phản chiếu / lớp phẳng bốn chỗ dùng chung `wordStyle` và `wordText`
- Wordmark có giãn chữ +0.03em thì hai nét ngang của «ft» vừa khít nối nhau, ở cỡ chữ lớn chỗ nối lộ một vạch sáng khử răng cưa — demo cho giãn chữ sau f về không, hai nét chồng lên nhau
- Xung trắng kèm SFX là bắt buộc (loại impact/whoosh-bright), trắng loé không tiếng đọc thành tư liệu rớt khung
- Vệt sáng phải cắt vào trong hình chữ (background-clip:text) — làm thành đốm sáng xuyên tâm phủ lên chữ sẽ tràn ra ngoài hình chữ, trên nền đen nhoè thành sương trắng (Q4 ánh sáng tràn)
- Nền nửa sau là mặt giấy sáng — nếu cảnh kế là nền tối cần nối thêm chuyển cảnh, hoặc dùng lại phần kết của thẻ này cắt thẳng

## Mã tham khảo
demos/transition/white-flash-logo-simplify-cut/
(WhiteFlashLogoSimplifyCut.tsx)
