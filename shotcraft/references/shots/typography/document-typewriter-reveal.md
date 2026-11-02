---
name: document-typewriter-reveal
Mô tả: Cửa sổ tài liệu dàn trang thật nguyên trang lơ lửng trong nền tối tự "viết" ra theo con trỏ, thanh bên bám theo, các mục lịch sử lần lượt rơi vào đường ray, máy quay lùi từ cận cảnh tiêu đề nghiêng bên ra toàn cửa sổ
Dùng cho: cảnh quay tính năng loại tài liệu/báo cáo/ghi chú; nhịp có mật độ thông tin cao nhất
Thời lượng: 150f (khoảng 5s, gồm đoạn đuôi history-list-stack và hold khẩu hiệu)
Năng lượng: thấp-trung bình (mật độ thông tin cao nhất, nhịp giữ vững để khán giả đọc chữ)
Nhãn: ui-entrance
---

## Ý đồ
Khán giả sẽ đọc rõ từng chữ trên màn hình — sức thuyết phục của cảnh này nằm hết ở chỗ "tài liệu là thật". Cách viết kiểu máy đánh chữ biến trang tĩnh thành "tài liệu đang được viết ra", các mục lịch sử ở thanh bên rơi vào bổ sung chiều sâu thời gian của "đầu ra liên tục".

## Cốt lõi chuyển động
- Các khối nội dung viết vào theo nhịp, từng cặp hai khối: mặt nạ màu nền trang neo phải thu hẹp từ trái→phải, caret màu nhấn cưỡi trên mép đang lộ
- @-mention tên người mọc nền màu nhấn sau khi wipe xong
- Hai cột trái phải vào bằng miếng vá màu nền thu đi từ trên→dưới, đường mảnh màu nhấn ở mép trong lớn lên theo reveal rồi mờ đi
- Đoạn đuôi (history-list-stack): 6 mục lịch sử lần lượt rơi từ trên xuống đường ray thanh bên, mỗi mục rơi kèm một tiếng pop
- Máy quay kéo từ cận cảnh tiêu đề nghiêng bên ra toàn cửa sổ (hai cột đều phải vào khung), sau đó nghiêng nhẹ từ trên xuống rồi dịch lên nhường phần dưới cho một dòng khẩu hiệu, chỉ đẩy gần cực chậm; trang là một cửa sổ ứng dụng lơ lửng trong nền tối (bo góc, viền sáng, đèn nền, bóng đổ dài), không phủ kín toàn màn hình

## Bảng thông số
| Tham số | Giá trị điển hình | Cảm giác khi chỉnh |
|---------|-------------------|--------------------|
| Nhịp viết vào | 20 khối từng cặp hai khối, cặp thứ g có cue = 8 + g·4.4, mỗi khối wipe 9f, cặp cuối xong ở ~57f (kịp trước khi toàn cửa sổ settle ở 64f) | Viết từng khối sẽ vượt ngân sách — "số khối × nhịp phải khớp ngân sách trước" là phép tính cốt lõi của thẻ này, tính trước rồi mới viết |
| Thủ pháp viết | Mặt nạ màu nền width 100%→0, bezier(0.4,0,0.6,1), màu mặt nạ lấy theo màu đo thực của mặt giấy có texture, bên phải che dư (tiêu đề 120px — chiều rộng đo của khối ngắn hơn bề rộng chữ đậm thực tế, nếu không từ cuối sẽ hở ra); caret màu nhấn 3px (tím cực quang đậm hơn một bậc + glow mềm cùng màu) chỉ đi theo khối mới nhất, chỉ cưỡi trong bề rộng chữ thực tế, viết xong 2f thì mờ đi; 8f trước khi khối đầu bắt đầu viết, đầu bút nhấp nháy chờ ở điểm bắt đầu tiêu đề | Nhiều caret xuất hiện cùng lúc sẽ lộ ngay; luôn chỉ có một "đầu bút" |
| Chấm li | Mặt nạ che dư sang trái 28px (::marker nằm ~22px bên trái chữ) | Không che dư chấm thì sẽ lộ sớm — mọi chi tiết dàn trang đã nướng vào texture ảnh chụp đều phải rà như vậy |
| @-mention | Bắt đầu 4f sau khi wipe xong, mọc nền màu nhấn trong 8f (tím cực quang 0.4), `mix-blend-mode: multiply` (nền phủ lên trên chữ trong texture, blend normal sẽ làm tên người nhạt đi); bỏ qua tiêu đề không phải tên người | Highlight muộn hơn lúc viết mới đọc thành "điểm quan trọng được đánh dấu"; cùng khung thì đọc thành texture dán |
| Hai cột vào | Cột trái cue 54 / cột phải cue 62, miếng vá màu nền thu từ trên→dưới 10f + đường màu nhấn 2px ở mép trong lớn lên theo reveal, mờ đi 24f | Hai cột lệch nhịp với phần thân, vào cùng lúc sẽ tranh sự chú ý |
| Mục lịch sử rơi vào | 6 mục, cue = 66 + i·5 (xếp sau khi wipe thanh bên xong 64f), mỗi mục rơi 9f; điểm đầu −48px, bezier(0.2,1.15,0.3,1) nảy nhẹ, bóng trên không `0 12·air px 24·air px` | Hình học mục sát ngay dưới các mục đã có trong texture nướng sẵn, cao hàng thẳng hàng — mục vẽ lại bằng DOM phải căn khít với mục sống trong texture |
| Sân khấu | Nền tối aurora: sau cửa sổ một vòng đèn nền màu nhấn (không gian trang translateZ −40, theo phối cảnh cửa sổ), bốn phía viền sáng 0 0 0 1.5px + bóng đổ dài 70px, mép trên một vệt highlight; khẩu hiệu kết 84px hai đoạn (đoạn hai màu nhấn) căn trái theo mép trái cửa sổ | Mặt giấy trắng ấm đặt trong nền tối lạnh trông như một ngọn đèn — sân khấu và cửa sổ phải cùng một hướng sáng, đèn nền đừng lấn mặt giấy |
| Máy quay | Máy quay cửa sổ 3D tự viết (CSS zoom cấp bố cục, Q2), spline Hermite bậc ba đơn điệu triển khai theo từng khung: f0 zoom 1.42 / rotY −18° / rotX 8° (góc trên trái cửa sổ và đèn sân khấu cùng vào khung) → f26 1.24 → f64 toàn cửa sổ 0.86 → f104 0.74 + rotX 9° + dịch lên 78px (phần dưới nhường cho khẩu hiệu) → f150 0.746 | Mở đầu quá gần (>1.6x) cả màn chỉ còn mặt giấy, nền tối và mép cửa sổ đều không thấy, đọc thành trang gốc trải phẳng; khi toàn cửa sổ hai cột phải đều vào khung (Q10) |

## Âm thanh
Đoạn viết ghim keyboard.mp3 cắt gọn ~50f (8→57f) phủ đoạn viết (foley dài đúng bằng động tác, S4); 6 tiếng pop liên tiếp của mục lịch sử cứ 5f một phát, âm lượng 0.40→0.25 giảm bậc làm suy hao theo khoảng cách (S2).

## Lỗi đã gặp
- Nội dung mock phải đạt cấp xuất bản: dàn trang gốc của sản phẩm, chữ phủ kín, thanh bên vào khung đầy đủ (Q10) — tài liệu qua loa cấp "texture + khẩu hiệu" sẽ khiến cả cảnh phải làm lại
- Tuân thủ dữ liệu: trong nội dung mock tuyệt đối không xuất hiện tên thật của khách hàng/thành viên (Q1)
- Khi trang tư liệu là nguồn dữ liệu sống (loại tài liệu cộng tác), chụp lại toàn bộ sẽ xóa mất texture đã chốt — dùng script tăng dần chỉ làm mới một trang một khoá
- Ví dụ màu nhấn (caret/@-mention/đường mép trong) trong mảnh mẫu là màu hổ phách, khi thích ứng brand mới thì thống nhất đổi sang màu nhấn của brand đích

## Mã tham khảo
demos/ui-entrance/document-typewriter-reveal/DocumentTypewriterReveal.tsx (gốc template/src/aifl/live/SceneWbr.tsx; âm gõ phím xem bảng SFX trong template/src/aifl/Main.tsx; cảnh này trong mảnh mẫu đảm nhiệm cảnh tài liệu báo cáo tuần)
