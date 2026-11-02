# Nguồn gốc và giấy phép của thẻ cảnh quay (thêm mới 48 thẻ vào 2026-08, sau khi tinh giản 2026-10 hiện còn 38 thẻ)

Lô thẻ cảnh quay này nghiên cứu thủ pháp chuyển động từ các video promo sản phẩm
được phát hành công khai và trang chủ của các dự án mã nguồn mở.
**Mọi triển khai đều được viết lại từ đầu** (re-implemented from scratch): kho không chứa bất kỳ
đoạn phim gốc, ảnh chụp màn hình, tài sản mỹ thuật hay yếu tố thương hiệu nào; văn bản, màu sắc, nội dung UI
trong phần triển khai đều là mẫu giữ chỗ trung tính. Tác giả gốc không tham gia dự án này,
việc thẻ ghi nguồn chỉ nhằm tri ân và truy nguồn nghiên cứu
("chỉ tham khảo, triển khai lại").

## Ranh giới pháp lý (quan trọng)

- **Thủ pháp/kỹ thuật** chuyển động trừu tượng (cấu trúc thời gian, ý tưởng easing, logic dàn dựng) nhìn chung thuộc phạm trù
  phương pháp và ý tưởng; nhưng **cách thể hiện cụ thể** (hình ảnh, mỹ thuật, văn bản, yếu tố thương hiệu của phim gốc,
  tổng thể nghe nhìn có thể nhận diện) được bảo hộ bởi bản quyền, nhãn hiệu và các quyền khác. Dự án này chỉ nghiên cứu cái trước,
  và tránh sao chép cái sau bằng cách viết lại toàn bộ, bỏ thương hiệu, dùng giữ chỗ.
- Tác phẩm nguồn "được phát hành công khai" **không đồng nghĩa** với việc cấp phép sao chép hay làm tác phẩm phái sinh. Bảng này ghi lại việc truy
  nguồn nghiên cứu, không phải chứng từ cấp phép; với nguồn chưa được cho phép rõ ràng, chúng tôi dựa vào thực hành "tham khảo thủ pháp +
  viết lại độc lập, không dùng tư liệu gốc", chứ không dựa vào bất kỳ sự cấp phép nào từ chủ quyền.
- Nếu bất kỳ chủ quyền nào cho rằng phần triển khai của một thẻ vẫn cấu thành việc sao chép cách thể hiện cụ thể của họ, xin tạo issue,
  chúng tôi sẽ kịp thời điều chỉnh hoặc gỡ bỏ nội dung và ghi chú nguồn tương ứng.

## Danh sách nguồn

Lưu ý: bảng dưới ghi nguồn theo **lô nghiên cứu** (một lô tương ứng một phim tham khảo hoặc một trang tham khảo,
bao phủ một số thẻ phát sinh từ lô đó); bản thân file thẻ không mang ghi chú nguồn, quy thuộc từng thẻ xem phụ lục
"Ánh xạ nguồn theo từng thẻ"ở cuối.

| Lô nghiên cứu | Nguồn | Loại | Trạng thái |
|---|---|---|---|
| anime.js | https://animejs.com/ demo trên trang chủ (GitHub: juliangarnier/anime) | Trang chủ dự án mã nguồn mở (dự án MIT; bản quyền cách thể hiện mỹ thuật của demo trên trang chủ thuộc tác giả) | Tham khảo thủ pháp, triển khai lại; không dùng code hay mỹ thuật của họ |
| remotion-bits.dev | https://remotion-bits.dev/ | Bộ ví dụ mã nguồn mở | Tham khảo thủ pháp, triển khai lại; không dùng code của họ |
| x.com/amirdzm | Hai tác phẩm motion phát hành công khai trên X (khoảng 13s "Storyboard → Result" v.v.) | Tác phẩm cá nhân (phát hành công khai, chưa được phép sao chép) | Tham khảo thủ pháp, triển khai lại; không có tư liệu gốc |
| x.com/1amanly | Tác phẩm motion phát hành công khai trên X | Như trên | Như trên |
| x.com/Jerrythe2d | Tác phẩm motion phát hành công khai trên X (khoảng 84s) | Như trên | Như trên |
| x.com/bohdanmotion | Tác phẩm motion phát hành công khai trên X (khoảng 26s) | Như trên | Như trên |
| x.com/thiswillblossom | Quảng cáo ý tưởng SaaS phát hành công khai trên X (khoảng 2.1s bốn ô) | Như trên | Như trên |
| x.com/tvnxty | Video promo thương hiệu/sản phẩm Firecrawl (khoảng 66s, phát hành công khai) | Video promo thương mại (phát hành công khai, chưa được phép sao chép) | Tham khảo thủ pháp, triển khai lại; không có tư liệu gốc |
| x.com/aizal_mp4 (một số thẻ) | Video promo sản phẩm Willow Voice (tác phẩm của nhà thiết kế chuyển động aizal, khoảng 41s) | Video promo thương mại (phát hành công khai, chưa được phép sao chép) | Tham khảo thủ pháp, triển khai lại; không có tư liệu gốc |
| Douyin Guan Ji She (dy09) | Bản dựng lại phim ý tưởng AI của Honor do tài khoản Douyin "Guan Ji She" phát hành (khoảng 22.6s) | Bản dựng đăng lại; nền tảng bên dưới là nội dung ý tưởng hướng thương hiệu (liên quan đến yếu tố thương hiệu Honor) | Tham khảo thủ pháp, triển khai lại; chữ hiệu thương hiệu đã được thay bằng từ giữ chỗ trung tính |
| Douyin Jiang Jing Lian (dy08, một số thẻ) | Tác phẩm do tài khoản Douyin "Jiang Jing Lian" phát hành công khai (khoảng 19.4s dọc) | Tác phẩm cá nhân (phát hành công khai, chưa được phép sao chép) | Tham khảo thủ pháp, triển khai lại; không có tư liệu gốc |
| reference/brand-scan | Tuỳ biến theo ảnh tham khảo do người dùng cung cấp | Nhu cầu nội bộ | Triển khai nguyên bản |

> Hạn chế về độ chính xác đã biết: nguồn X / Douyin lúc đó được ghi theo đơn vị trang chủ tài khoản, không lưu
> URL từng bài đăng cụ thể (phim gốc chỉ lưu cục bộ trong thời gian nghiên cứu, chưa đưa vào kho). Trong bảng đã cố gắng bổ sung
> thời lượng và mô tả nội dung của các tác phẩm nhận diện được; nếu cần truy nguồn từng mục có thể dựa vào đó tìm kiếm trong tài khoản tương ứng.

## Ánh xạ nguồn theo từng thẻ

Quan hệ tương ứng giữa 38 thẻ hiện còn và các lô nghiên cứu (từ bản ghi ánh xạ đoạn thời gian phim gốc trong kỳ nghiên cứu):

| Nguồn | Thẻ |
|---|---|
| Demo trên trang chủ anime.js | `radial-wave`, `value-stagger-gradient` |
| remotion-bits.dev | `basic-3d-scene`, `blur-slide`, `card-stack`, `carousel-3d`, `cursor-flyover`, `flying-words`, `fracture`, `glitch-cycle`, `gradient-transition`, `list-reveal`, `mosaic-reframe`, `terminal-3d` |
| x.com/1amanly | `avatar-bracket-carousel`, `countdown-arc-scatter`, `pill-chip-slot-cycle-handled`, `radial-ripple-phone-chips` |
| x.com/Jerrythe2d | `bezier-source-converge-merge`, `chip-grid-single-select-blackout`, `doc-park-left-pill-deal`, `picker-carousel-feature-cycle`, `scan-bracket-sweep`, `vertical-word-roll-blur-cycle` |
| x.com/aizal_mp4 (Willow Voice) | `aurora-bloom-bg-flip`, `glass-pill-dictation-typing` |
| x.com/amirdzm (tác phẩm a) | `brace-expand`, `grain-dissolve` |
| x.com/bohdanmotion | `outline-word-fill`, `word-relay-geometry` |
| x.com/thiswillblossom | `quad-split-parallel-scenes` |
| x.com/tvnxty (video promo Firecrawl) | `product-card-progressive-assemble`, `research-card-stack-scroll` |
| Douyin Guan Ji She | `logo-shrink-wordmark-lockup`, `white-flash-logo-simplify-cut` |
| Tuỳ biến theo ảnh tham khảo của người dùng (brand-scan) | `assemble-then-type-flyin`, `scanline-annotate-focus`, `scanline-assemble-flyin` |
