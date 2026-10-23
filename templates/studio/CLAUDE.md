# Studio dựng video

Thư mục này là **studio** của Video Edit Agent (plugin `video-edit`): chứa brand kit và các dự án video.
Code nằm trong plugin — ở đây chỉ có dữ liệu.

- `brand-kit/<brand>/` — brand.json (màu, font, phụ đề, logo, nhạc…), brand.md (giọng văn, quy tắc chữ), logo/, fonts/, music/, broll/, style-refs/
- `brand-kit/_mau/` — mẫu để tạo brand mới, không dùng trực tiếp
- `projects/<ten-video>/` — input/ (CHỈ ĐỌC), work/, output/, project.json (brand + brief + mã việc VD-… + link Drive)
- `studio.json` — cấu hình Google Drive (`Media Assets/02 Video`, `va drive status`) và Sheet Hệ thống Dựng video (`va sheet status`)
- `.tracker/` — bộ đệm + hàng đợi ghi Sheet (đừng sửa tay)

Quy tắc: luôn trả lời bằng tiếng Việt; không sửa/ghi đè file gốc trong input/ hay file người dùng đưa;
luôn hỏi duyệt trước khi dựng bản cuối; dịch vụ trả phí phải hỏi trước.
Bắt đầu bằng skill `edit-video` (gõ /video-edit:edit-video) hoặc `brand-setup` nếu chưa có brand.
