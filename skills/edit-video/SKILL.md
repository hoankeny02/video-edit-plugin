---
name: edit-video
description: Dựng trọn gói video dọc 9:16 từ video thô — hỏi brief, cắt lời vấp, phụ đề theo brand, B-roll, motion graphic, duyệt bởi video-qa, xuất MP4/CapCut, carousel. Dùng khi người dùng gõ /video-edit:edit-video, hoặc nói "dựng video", "edit video này", "làm trọn gói video".
argument-hint: <ten-video> [cứ làm luôn]
allowed-tools: Bash(va:*), Bash(${CLAUDE_PLUGIN_ROOT}/bin/va:*), Read, Write, Edit
---

# Dựng video trọn gói

**Lệnh `va`** = `${CLAUDE_PLUGIN_ROOT}/bin/va`. Nếu gõ `va` báo không tìm thấy, dùng đường dẫn đầy đủ đó.
Mọi lệnh chạy trong **thư mục studio** của người dùng (có file `.video-studio`). Luôn nói tiếng Việt, ngắn gọn.

## Bước 0 — Môi trường (chỉ làm khi cần)
1. `va doctor`. Báo "Chưa cài đặt" / ❌ công cụ → làm theo skill **setup**.
2. Chưa phải studio → hỏi người dùng muốn đặt studio ở đâu (gợi ý `~/Video Studio`), rồi `va studio-init <đường-dẫn>`
   và nhắc họ mở Claude Code tại thư mục đó cho các lần sau.
3. `va status` → xem có brand nào. **Chưa có brand thật** (chỉ `_mau`) → chạy skill **brand-setup** trước
   (học viên mới thường rơi vào trường hợp này).
4. `va drive status` → studio đã nối Google Drive (`Media Assets/02 Video`) chưa. Chưa nối → hỏi 1 câu có muốn nối không
   (skill **drive** mục A); không muốn thì bỏ qua, mọi bước dựng vẫn chạy.
5. `va sheet status` → đã nối Sheet "Hệ thống Dựng video" chưa (skill **sheet**). Đã nối → `va sheet pull-plan` + pull đầu phiên.

## Bước 1 — Brief (LUÔN hỏi trước khi làm, gộp thành 1 lần hỏi)
Dùng AskUserQuestion nếu có, hỏi những gì còn thiếu:
- **Brand** nào (liệt kê brand trong `brand-kit/`)
- **Kênh đăng**: TikTok / Reels / Shorts / Facebook
- **Độ dài mong muốn**: giữ nguyên nhịp / ≤ 60s / ≤ 90s
- **Phong cách**: theo brand.md / năng động nhiều đồ hoạ / tối giản / theo video mẫu trong `style-refs/`
- **Mục tiêu / CTA**: theo dõi / lưu / comment từ khoá / nhắn tin / mua hàng
- **Đầu vào**: đường dẫn video thô (bắt buộc), kịch bản (nên có), B-roll riêng cho video này (tuỳ chọn).
  Người dùng đưa link Drive thay vì file → nhờ tải về máy (connector không tải được video) rồi đưa đường dẫn.
- **Chế độ**: duyệt từng bước (mặc định) hay "cứ làm luôn"
Rồi tạo dự án (chỉ SAO CHÉP file, không đụng file gốc):
`va new <ten> <video> --brand <b> --ten "<tên có dấu>" [--ct CT-…] --script <file> --broll <thư-mục> --platform <k> --length <giây> --style "<…>" --goal "<…>"`
Tên dự án: chữ thường không dấu, gạch ngang. `va new` tự cấp **mã việc VD-YYMMDD-NN** (tên thư mục/file trên Drive).
Việc từ Agent Content → luôn có `--ct`. Dự án đã có → `va status <ten>` và **làm tiếp từ bước dở**.
Đã nối Drive → hỏi có lưu video thô lên `01 Footage theo việc` không (skill **drive** mục B; làm song song, không chặn dựng).

Đọc `brand-kit/<brand>/brand.md` một lần để nắm giọng văn, quy tắc chữ, CTA chuẩn — dùng cho mọi chữ agent viết.

## Bước 2 — Quy trình

| # | Việc | Skill | Điểm dừng (chế độ duyệt) |
|---|---|---|---|
| 1 | Chép lời + cắt vấp, lặng, nói lặp | **cut-stumbles** | ⏸ Duyệt bảng cắt → xuất **bản cắt thô** `va render-cut <ten> --preview` → ⏸ người dùng xem bản cắt thô **trước khi** làm hiệu ứng |
| 2 | Phụ đề theo brand | **captions** | — |
| 3 | B-roll (dự án + thư viện brand) | **broll** | ⏸ Duyệt bảng B-roll + cảnh còn thiếu |
| 4 | Motion graphic theo brief/brand | **motion** | ⏸ Duyệt bảng đồ hoạ (gộp với bước 3 nếu được) |
| 5 | Bản xem thử `va render <ten> --preview` | — | — |
| 6 | **Duyệt chất lượng**: gọi subagent **video-qa** (Agent tool, subagent `video-edit:video-qa`) với tên dự án | — | Sửa các lỗi ❌ nó báo, dựng lại bản xem thử nếu có sửa. Ghi kết quả: `va sheet recap <ten> --buoc QA --qa "…"` |
| 7 | Gửi bản xem thử + tóm tắt QA cho người dùng | — | ⏸ Góp ý → sửa → lặp |
| 8 | Xuất bản cuối | **export** | ⛔ **LUÔN hỏi**, kể cả chế độ "cứ làm luôn". Hỏi luôn: chỉ MP4 hay thêm bộ file cho CapCut. Người dùng duyệt → `va approve <ten> --nguoi "<tên>"` trước khi xuất |
| 9 | Carousel (hỏi có muốn không) | **carousel** | ⏸ Duyệt chữ slide |
| 10 | Bàn giao lên Drive `02 Final/<tháng>/<VD · tên>` (nếu đã nối Drive) | **drive** mục D | ⏸ Người dùng kéo file lên → agent đối chiếu `va drive link … --kiem` mới báo xong |

Chế độ "cứ làm luôn": bỏ qua các ⏸, chỉ dừng ở ⛔. Vẫn chạy video-qa.
Đã nối Sheet: các lệnh `va` tự xếp hàng ghi tab 01 / 03 — **`va sheet push` ở mỗi ⏸, sau QA, và trước khi kết thúc** (skill **sheet** mục B).
Góp ý cần sửa → `va sheet recap <ten> --buoc Sửa --gop-y "…" --trang-thai "Cần sửa"`.

## Nguyên tắc
- Không sửa/ghi đè file trong `input/`, brand kit (trừ khi người dùng bảo cập nhật brand), hay file gốc người dùng đưa.
- Góp ý giữa chừng → sửa đúng file nguồn rồi chạy lại từ bước bị ảnh hưởng
  (đổi cắt → apply-cuts → captions → broll-apply → render; B-roll/đồ hoạ neo theo từ nên tự bám lại).
- Lệnh lâu (transcribe, render, export) chạy nền; báo tiến độ 1 câu.
- Cuối mỗi bước: 1–2 câu đã làm gì / người dùng cần xem gì. Kết thúc: `va status <ten>` + đường dẫn file đầu ra
  (+ link thư mục Drive Final nếu đã bàn giao — chỉ khi `va drive link` báo ✅).
- **Không có video thô**, chỉ có website/app cần làm video giới thiệu → skill **promo** (bộ shotcraft đi kèm plugin).
- Chạy lẻ ("chỉ cắt vấp", "làm lại carousel") → gọi thẳng skill con.
