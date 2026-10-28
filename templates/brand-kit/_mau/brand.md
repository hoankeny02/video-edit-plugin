# Brand: <Tên thương hiệu>

> File này dành cho những thứ máy không đo được: giọng văn, quy tắc chữ, điều nên tránh.
> Con số (màu, cỡ chữ, vị trí) nằm trong brand.json. Agent đọc file này khi viết chữ cho
> tiêu đề, đồ hoạ, CTA, carousel và khi duyệt bản cuối (video-qa).

## 1. Thương hiệu là ai
- Lĩnh vực / sản phẩm:
- Khách hàng mục tiêu:
- Kênh đăng chính: (TikTok / Reels / Shorts / Facebook…)

## 2. Giọng văn
- Xưng hô: (mình – bạn / tôi – anh chị / em – mọi người…)
- Tính cách: (chuyên nghiệp / gần gũi / hài hước / truyền cảm hứng…)
- Câu chữ: (ngắn gọn, nhiều động từ… / dùng thuật ngữ tiếng Anh nào được giữ nguyên)

## 3. Quy tắc chữ trên video
- Viết hoa: (chỉ chữ đầu câu / IN HOA tiêu đề…)
- Số: (viết số "3" hay chữ "ba")
- Từ / cụm từ KHÔNG dùng:
- Emoji: (có / không / chỉ dùng …)

## 4. CTA chuẩn
- CTA mặc định: (ví dụ: "Theo dõi để xem thêm mẹo")
- Từ khoá comment (nếu có):

## 5. Phong cách hình ảnh
- Nhịp dựng: (nhanh, cắt 2–3 giây / chậm, kể chuyện…)
- Đồ hoạ ưa dùng: (xem ảnh graphics-gallery.png sau khi tạo)
- Video mẫu tham khảo: (đặt trong style-refs/)

## 6. Thư mục trong brand kit
- `logo/` — logo PNG nền trong suốt (bản sáng + bản tối nếu có)
- `fonts/` — font riêng (.ttf/.otf, có dấu tiếng Việt)
- `music/` — nhạc nền ĐÃ CÓ BẢN QUYỀN sử dụng
- `music/sfx/` — tiếng hiệu ứng (whoosh, pop, tick, ding…) có quyền sử dụng; bật bằng `brand.json > sfx`
- `broll/` — thư viện cảnh quay dùng chung mọi video (sản phẩm, văn phòng, khách hàng…)
- `style-refs/` — video mẫu để học phong cách

## 7. Lưu ý về tiếng hiệu ứng
- Chỉ đưa vào `music/sfx/` những file đã **nghe và kiểm chứng sạch** (không có giọng nói). Có thể chép lời file ngắn bằng whisper để chắc. Ví dụ đã gặp: một file tên `woosh.mp3` chứa giọng "Ôi dai ôi".
- Tiếng hiệu ứng nên **thưa** (vài điểm mỗi video: lúc thẻ/bước mới hiện ra, và một tiếng kết), không phủ nhạc nền liên tục. Tham khảo `docs/phong-cach-edit-tham-khao.md`.
- Nếu brand đã chốt bỏ một tiếng nào, đặt các hiệu ứng dùng tiếng đó trong `brand.json > sfx.map` thành `null`.
