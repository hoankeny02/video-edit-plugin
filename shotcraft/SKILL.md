---
name: video-shotcraft
description: Làm video promo sản phẩm số từ dự án frontend hoặc trang web bằng Remotion, với ảnh chụp trang thật, thẻ cảnh quay (shot card), mẫu Ink Press, khớp nhịp nhạc và thiết kế âm thanh. Dùng khi làm video promo trọn gói, làm lại mẫu Ink Press, dựng một cảnh lẻ từ thẻ cảnh quay, hoặc tìm, thêm, thay, căn tiếng hiệu ứng (SFX) cho video sản phẩm hay cảnh đã có, kể cả chỉ tìm SFX ứng viên.
---

# video-shotcraft: làm video sản phẩm giàu chất điện ảnh

Một thư viện năng lực tự chứa: 124 thẻ cảnh quay (kèm mã nguồn demo), một video promo mẫu đã
nghiệm thu đầy đủ, các component dùng lại được, công cụ chọn SFX từ Freesound kèm BGM dự phòng,
và quy trình sáu giai đoạn. Trọng tâm hiện tại là video promo sản phẩm web/desktop, nhưng thẻ
cảnh quay là bộ từ vựng chuyển động dùng chung, nên cũng có thể rút riêng một thẻ để dựng
một cảnh lẻ trong bất kỳ video nào. Danh sách thẻ nằm trong `references/shots/`.

Chữ trên video (tiêu đề, phụ đề, số liệu, nhãn) phải dùng font đủ dấu tiếng Việt, ví dụ
Be Vietnam Pro hoặc Inter; kiểm tra render thử các ký tự có dấu trước khi dựng hàng loạt.

## Khi gọi, trước hết xác định phạm vi công việc

**Chỉ xử lý SFX của video hoặc cảnh đã có**: đọc thẳng `references/sound-design.md` và
`references/sfx-sourcing.md`, vào bước chọn, phân tích hoặc căn âm thanh, không cần chọn lại chế
độ làm cả video. Nếu chỉ cần ứng viên, chạy `sfx-source.py search` và đưa trang nguồn/đường nghe
thử, không tải về, không sửa hình, không render. Khi hành động, chất liệu, thời lượng mục tiêu và
yêu cầu giấy phép đã đủ để tìm kiếm thì không bắt người dùng cung cấp trọn dự án video trước.
Người dùng đã chỉ định file âm thanh thì dùng đúng file đó; cần đo thì chạy `analyze`, không tự
tìm âm thanh thay thế. Chỉ chỉnh BGM thì theo quy trình BGM trong sound-design; im lặng hoặc nói
rõ không cần SFX thì không kích hoạt tìm SFX.

**Làm mới một video promo trọn gói** thì tiếp tục theo các chế độ dưới đây.

Video promo trọn gói có ba chế độ không gộp lẫn nhau. Trước khi thu thập tư liệu, dựng storyboard
hay triển khai, hãy xét người dùng đã chọn rõ chưa; đã chọn thì làm luôn, không hỏi lại, cũng
không đổi sang chế độ khác.

1. **Dùng mẫu Ink Press**: giữ nguyên quy trình thay thế của Ink Press. Đọc `template/TEMPLATE.md`,
   thay ảnh chụp, nội dung chữ và thông tin thương hiệu của sản phẩm mục tiêu theo cấu trúc cảnh có sẵn.
2. **Chế độ tự do (agent tự quyết)**: đọc `references/pipeline.md`. Agent dựa trên yêu cầu sẵn có
   của người dùng và nội dung dự án để tự quyết hướng hình ảnh, ánh xạ cảnh, storyboard, tư liệu
   và âm thanh, rồi đẩy liên tục tới video thành phẩm; không dừng chờ người dùng xác nhận ở các
   khâu brief sản phẩm, styleframe, ánh xạ cảnh hay storyboard.
3. **Chế độ cùng làm**: đọc `references/guided-free-creation.md`. Agent đưa ra nhận định và
   phương án có căn cứ, người dùng lần lượt xác nhận brief sản phẩm, bảng quyết định, hướng hình
   ảnh, ánh xạ cảnh và storyboard cuối; sau khi storyboard được duyệt mới vào giai đoạn thu thập
   tư liệu cuối và sản xuất trong `references/pipeline.md`.

Khi người dùng đưa đường dẫn dự án, URL, bản quay màn hình hoặc ảnh chụp trang nhưng chưa chọn
chế độ, hãy làm một **kiểm tra sản phẩm tối thiểu, chỉ đọc**: hiểu định vị sản phẩm, tính năng
chính, hình ảnh trang, các trạng thái có thể trình diễn và rủi ro về tư liệu; không sửa dự án
nghiệp vụ, không thu thập dữ liệu nhạy cảm, không viết code video. Sau đó nêu ba chế độ và giải thích:

- Ink Press có hợp với sản phẩm này không, căn cứ cụ thể cho việc hợp hay không hợp;
- Chế độ tự do và chế độ cùng làm mỗi chế độ có hợp không, dự kiến giữ lại những dấu hiệu hình ảnh nào của sản phẩm;
- Agent đề xuất chế độ nào, kèm căn cứ và đánh đổi.

Rồi hỏi rõ: **"Dựa trên kiểm tra sản phẩm ở trên, tôi đề xuất dùng chế độ ×× . Bạn có muốn tiếp tục theo chế độ này không?"**
Đồng thời cho người dùng biết: có thể xem danh sách thẻ trong `references/shots/` để chọn các cảnh chuyển động muốn dùng trong video.

Khi người dùng chưa đưa dự án hoặc trang nào để kiểm tra, giới thiệu ngắn ba chế độ rồi hỏi;
đừng mặc định đề xuất Ink Press chỉ vì nó là mẫu có sẵn.

- Người dùng chọn mẫu: đọc trọn `template/TEMPLATE.md`, làm theo quy trình gốc của mẫu.
- Người dùng chọn chế độ tự do: đọc trọn `references/pipeline.md`, Agent tự đẩy tiến độ, không chờ xác nhận từng giai đoạn.
- Người dùng chọn chế độ cùng làm: đọc trọn `references/guided-free-creation.md`, cộng tác theo các điểm xác nhận trong đó.
- Người dùng chưa quyết: dừng ở đây chờ chọn; không tự chọn thay, cũng không bắt đầu làm.

**Ngoại lệ một: người dùng đã gọi tên mẫu Ink Press thì coi như đã chọn chế độ mẫu.**
Ví dụ "dùng mẫu Ink Press làm video promo cho sản phẩm của tôi". Khi đó đừng hỏi lại, đọc trọn
`template/TEMPLATE.md` rồi làm theo mẫu.

**Ngoại lệ hai: người dùng đã chỉ định rõ thẻ cảnh quay cần dùng hoặc tham khảo thì ràng buộc cảnh đã chọn.**
Ví dụ "dùng `deck-deal-flyin` và `row-embed` làm video này" hoặc "tham khảo hiệu ứng của
`spotlight-hero-card`". Khi đó đừng giới thiệu mẫu, cũng đừng hỏi có dùng mẫu không; hãy
xác nhận cảnh được chỉ định bằng tên thẻ (tra `ls references/shots/*/<ten>.md`), đọc trọn từng thẻ,
và theo mục "Mã tham khảo" của thẻ để tìm đúng mã nguồn demo. Cảnh lẻ có thể làm ngay khi tư liệu
mục tiêu đã rõ; với video promo trọn gói mà chưa nói dùng chế độ tự do hay cùng làm thì chỉ hỏi
hai chế độ này, cảnh được chỉ định là ràng buộc cho phần sản xuất sau, không tự coi là chế độ cùng làm.

## Bốn cách dùng

1. **Video promo trọn gói (dùng mẫu)**: muốn hiệu quả rất giống video mẫu →
   đọc `template/TEMPLATE.md`, theo "hướng dẫn đổi sản phẩm" để thay tư liệu và chỉnh từng cảnh.
2. **Video promo trọn gói (chế độ tự do)**: muốn phong cách mới và giao agent tự quyết → đọc
   `references/pipeline.md`, đi liên tục từ hiểu sản phẩm tới duyệt cuối, giữa chừng không chờ xác nhận.
3. **Video promo trọn gói (chế độ cùng làm)**: muốn tham gia các quyết định then chốt → đọc
   `references/guided-free-creation.md`, xác nhận brief sản phẩm, bảng quyết định, hướng hình
   ảnh, ánh xạ cảnh và storyboard cuối; được duyệt thì tiếp tục từ bước thu thập tư liệu cuối của quy trình.
4. **Cảnh lẻ / một hiệu ứng**: chọn thẻ từ `references/shots/`, đọc trọn thẻ và theo "Mã tham
   khảo" tìm đúng mã nguồn demo, rồi điều chỉnh cho tư liệu mục tiêu.

## Ranh giới giữa chế độ tự do và chế độ cùng làm

**Chế độ tự do** giao quyết định sáng tạo và kỹ thuật cho agent. Agent tự suy ra trọng tâm sản
phẩm, hướng hình ảnh, ánh xạ cảnh, storyboard, cách xử lý tư liệu và phương án âm thanh từ nội dung
dự án, ghi lại các nhận định then chốt rồi thực hiện luôn; trừ khi thiếu đầu vào cần thiết không thể
suy ra an toàn, còn lại không hỏi, không dừng từng giai đoạn, không yêu cầu người dùng xác nhận
sản phẩm trung gian. Yêu cầu rõ ràng sẵn có của người dùng luôn là ràng buộc, lựa chọn mặc định của
agent không được ghi đè.

**Chế độ cùng làm** mới xác nhận từng giai đoạn. Mặc định đọc `references/guided-free-creation.md`,
mỗi lượt chỉ hỏi 1–3 câu giúp giảm làm lại nhiều nhất, và dừng chờ xác nhận ở brief sản phẩm, bảng
quyết định, hướng hình ảnh, ánh xạ cảnh và storyboard cuối. Người dùng xác nhận hướng nghiệp vụ và
sáng tạo; agent tự lo cách thu thập tư liệu, thông số triển khai, ghim frame SFX, dự án Remotion,
render và QA kỹ thuật.

Trong chế độ cùng làm, khi người dùng nói rõ "bạn toàn quyền quyết định" hoặc "bỏ qua xác nhận
làm luôn", chuyển sang chế độ tự do và ghi lại lựa chọn này; đừng vừa nói là tự đẩy tiến độ vừa tiếp
tục đòi xác nhận từng giai đoạn.

Ánh xạ tính năng sang cảnh chỉ là "chọn ngữ pháp chuyển động nào", chưa phải storyboard đầy đủ.
Sau khi ánh xạ được xác nhận, agent phải tiếp tục đưa ra thứ tự cảnh, thời lượng, hình ảnh cụ thể,
trạng thái trang, nguồn tư liệu, phụ đề, chuyển cảnh và SFX; chỉ khi storyboard đầy đủ được xác nhận
mới vào bước thu thập tư liệu cuối. Khi người dùng chọn cảnh từ danh sách thẻ, chỉ cần đưa tên thẻ
hoặc "tên thẻ · tên kiểu"; agent tự đọc thẻ và mã nguồn demo cục bộ.

## Nguyên tắc cốt lõi

1. **Dựng lại trang có sẵn thì phải dùng ảnh chụp thật; tự vẽ UI chỉ cho trường hợp không phải
   dựng lại, và chất lượng cùng độ rõ ý là ngưỡng bắt buộc.** Khi thể hiện trang thật của sản
   phẩm, bước đầu tiên là chạy dev server cục bộ, dùng trình duyệt headless chụp texture toàn trang
   2x + cắt từng phần tử + bảng toạ độ layout.json. Với cảnh không phải dựng lại (mở đầu trừu
   tượng, đoạn thương hiệu, component trưng bày độc lập) được phép tự vẽ UI, nhưng nếu không đạt
   chất lượng xuất bản hoặc người xem không hiểu nó diễn đạt gì thì quay về hướng ảnh chụp. Dữ liệu
   trên trang xử lý theo mức rủi ro: dữ liệu demo công khai chỉ được giữ khi brief sản phẩm xác nhận
   rõ; dữ liệu khách hàng, cá nhân, nội bộ, khoá bí mật, thời gian thực hay nhạy cảm khác bắt buộc
   dùng nội dung hư cấu hoặc đã che, và phải đóng băng trước khi thu thập.

2. **Ngôn ngữ hình ảnh cả video phải mọc ra từ chính sản phẩm, không dựng thêm một "lớp áo
   promo" không liên quan.** Trước khi làm styleframe, hãy trích từ hệ thiết kế, mã nguồn hoặc
   computed styles của sản phẩm/website và ghi vào design spec: họ font và độ đậm, thang cỡ chữ,
   line-height/letter-spacing, lưới, khoảng cách, căn lề, mật độ thông tin và bo góc, cùng màu nền/bề
   mặt/chữ/nhấn/trạng thái, gradient và chất liệu. Mọi tiêu đề, phụ đề, số liệu, thẻ chữ, bố cục,
   chuyển cảnh, hạt, hiệu ứng sáng và màu của các chuyển động khác trong video đều phải dùng lại
   hoặc mở rộng có tiết chế từ bộ token này, đồng thời khớp giọng điệu, gu và chất cảm của sản phẩm.
   Khi theo mẫu hoặc thẻ cảnh quay, chỉ kế thừa cấu trúc cảnh, ngữ pháp chuyển động, nhịp và các
   thông số đã chỉnh; font, dàn chữ, màu và chất liệu phải làm lại theo sản phẩm mục tiêu. Nếu vì
   cần kể chuyện mà lệch khỏi hình ảnh sản phẩm, chế độ cùng làm nêu lý do và để người dùng xác
   nhận; chế độ tự do ghi lý do và đánh đổi vào design spec rồi làm tiếp.

3. **Chất điện ảnh đến từ sự phối hợp của đường máy, ánh sáng, nhịp và âm thanh, không đến từ
   hoạt hình phô diễn.** Những thứ được công nhận lặp đi lặp lại: một vòng cung hành động trọn
   vẹn cho một nhân vật chính (rọi sáng → đẩy gần → lơ lửng → về vị trí), gia tốc dẫn bởi ẩn dụ vật lý
   (chia bài), camera nghiêng bên orbit quanh cận cảnh, và câu âm thanh riser → impact → sparkle.
   Phần tử vào hàng loạt dựa vào chính chuyển động, không dựa vào việc phát sáng từng cái: glint/
   bloom trang trí bắn hàng loạt là rẻ tiền, hiệu ứng sáng một điểm chất lượng cao thì được.

4. **Mỗi cảnh chỉ kể một hiệu ứng; thông tin then chốt chốt xong phải có chỗ thở.** Một thủ pháp
   hoạt hình (bay vào/xếp chồng/lật trang) cả video chỉ làm nhân vật chính một lần; cảnh lặp,
   tagline lặp đều xoá. Thiên hướng về nhịp là một chiều: mọi phản hồi trước nay đều nghiêng về
   "chậm lại/dừng lâu", chưa bao giờ có lần nào "chậm quá" — logo/chữ thương hiệu chốt xong hold
   ≥1s, hiệu ứng hàng loạt kết thúc để tĩnh 0.5s, hành động chính của phần mở đầu cho đủ 3s. Khi xếp
   timeline phải dành sẵn ngân sách frame cho hold/rest.

5. **Video có BGM nhịp mạnh thì mọi chuyển cảnh và hiệu ứng phải rơi đúng vào nhịp.** Người dùng
   đã chọn nhạc → trước khi bắt tay làm, phân tích nhịp (librosa khớp lưới để tìm BPM/pha thật +
   phân loại ba lớp kick/snare/hihat để định vị trống), lưới đạt độ phủ transient mới được dựng
   storyboard; timeline viết theo số phách `beatF(n)`, các điểm nhấn thưa ghim vào transient thật
   chứ không phải điểm nội suy của lưới, render xong tách track âm thanh từ video thành phẩm để đo
   lại, sai số điểm cắt ≤3f. Khớp nhịp quản lý thời điểm chứ không phải biên độ: xung nhịp tác động
   lên toàn khung hình/lớp camera được xem như slam lớn, cả video ≤3 chỗ (aesthetic-rules R4), các
   điểm nhịp còn lại chỉ cho phần tử chuyển động ở lớp phần tử. Phương pháp xem
   `references/music-beat-sync.md`.
   Video có BGM khi render cuối luôn giao hai bản: bản có BGM + bản không BGM (giữ SFX), render từ
   cùng timeline qua inputProp `bgm`, để người dùng tự phối nhạc ở khâu hậu kỳ.

6. **Dùng hiệu ứng của thẻ cảnh quay thì phải tra đúng tên thẻ và đọc đúng mã demo thực hiện.**
   Trước tiên kiểm tên thẻ và style bằng file trong `references/shots/<nhóm>/<ten>.md`, rồi theo
   mục "Mã tham khảo" của thẻ để tìm đúng TSX. Thẻ chỉ cho ngữ nghĩa và bảng thông số; mã nguồn demo
   chính xác mới là sự thật về thông số đã chỉnh (easing, tỉ lệ thời gian, thời điểm gỡ mask, cách
   tránh các lỗi đã gặp). Cho phép điều chỉnh thích ứng, nhưng tham số được thẻ đánh dấu ở mục "Lỗi
   đã gặp / điểm sống còn" không được hạ chuẩn — chuẩn chất lượng chỉ tăng không giảm. Dựa vào tên
   thẻ và cách hiểu để viết lại = bỏ toàn bộ tích luỹ đã chỉnh.

7. **Chế độ cùng làm đưa các sản phẩm rẻ lên trước để xác nhận; chế độ tự do giữ cùng những phán
   đoán đó thành hồ sơ thực thi.** Thứ tự brief sản phẩm → bảng quyết định từ yêu cầu tới thực thi
   → hướng chữ → styleframe → ánh xạ cảnh → storyboard không đổi; chế độ cùng làm đưa từng cấp cho
   người dùng xác nhận, chế độ tự do do agent tự chọn và đẩy liên tục. Cả hai chế độ đều không được
   vào triển khai từng cảnh khi hướng chưa định.

8. **Nghiệm thu xuyên suốt + duyệt độc lập trước khi giao.** Từ giai đoạn 5, mỗi cảnh dùng
   `npx remotion still` xuất khung tĩnh tự kiểm, mỗi vòng sửa render cả video + ffmpeg trích frame
   xem lại; trước khi giao bắt buộc cử một subagent ngữ cảnh sạch làm duyệt cuối độc lập. Đầu vào
   cho bên duyệt gồm video thành phẩm, các frame then chốt, brief sản phẩm, bảng quyết định từ yêu
   cầu tới thực thi, hướng hình ảnh/styleframe đã xác nhận hoặc ghi lại theo chế độ hiện tại, ánh xạ
   tính năng sang cảnh, tên thẻ/biến thể, mã demo TSX chính xác, storyboard cuối, thẻ cảnh quay đã chọn
   và các nguyên tắc thẩm mỹ; theo `references/final-review.md` kiểm đồng thời tính nhất quán với
   phương án, đủ tính năng, độ trung thực của cảnh, chất lượng hình/âm kỹ thuật và an toàn dữ liệu,
   ra báo cáo từng điều kèm bằng chứng theo số frame. Người làm có thiên kiến xác nhận với sản phẩm
   của mình, lượt kiểm đầu tiên không bao giờ được giao cho người dùng.

9. **Render có tính xác định**: cấm `Date.now()`/`Math.random()`, mọi giả ngẫu nhiên đều dùng
   seed cố định (mulberry32/hash, seed suy ra từ index), tái lập được từng frame.

## Quy trình

Chế độ tự do chạy `references/pipeline.md` liên tục từ giai đoạn 0, không chờ người dùng xác nhận
từng giai đoạn. Chế độ cùng làm trước hết theo `references/guided-free-creation.md` hoàn tất các
giai đoạn 0–3 (hiểu sản phẩm, hướng hình ảnh, ánh xạ cảnh và xác nhận storyboard), rồi tiếp tục từ
thu thập tư liệu cuối ở giai đoạn 4 của pipeline, không hỏi lại hay thiết kế lại. Ở giai đoạn 2–3
quét frontmatter các thẻ trong `references/shots/` để chọn cảnh theo đường năng lượng; giai đoạn
5–7 liên tục đối chiếu `references/aesthetic-rules.md` để tự kiểm; giai đoạn 6 đọc
`references/sound-design.md` và `references/sfx-sourcing.md`, tải SFX từ Freesound theo nhu cầu;
video khớp nhịp thì bám `references/music-beat-sync.md` từ đầu đến cuối.

### Giao cuối (dùng chung cho mọi chế độ)

Sau khi giao video thành phẩm, **chủ động mở Motion Workbench trước** (đừng chờ người dùng hỏi):

```bash
node workbench/scripts/open.mjs <thư mục dự án thành phẩm>   # liên kết dự án → chạy dev server (5198) → trình duyệt tự nhập video thành phẩm
```

Báo địa chỉ http://localhost:5198 cho người dùng và nói bằng một câu: video đã được tách thành
nhiều track theo cảnh / chuyển cảnh / phụ đề / âm thanh, chữ trên thẻ, màu, cỡ chữ, vị trí, đổi tốc
độ đều chỉnh trực quan từng mục được, sửa xong bấm "xuất video". Để tách và nhập được, dự án phải có
manifest `src/workbench.ts` — viết ở giai đoạn sản xuất theo `references/workbench.md` §2–3 (đường
dùng mẫu đã có sẵn).

## Khi nào đọc file nào

| Thời điểm | Đọc |
|------|----|
| Dự án vừa bắt đầu và chưa chọn chế độ | Kiểm tra chỉ đọc tối thiểu, rồi nêu ba chế độ video promo trọn gói và đưa đề xuất |
| Chế độ tự do | pipeline.md (agent tự hoàn tất giai đoạn 0–7, không chờ xác nhận từng giai đoạn) |
| Chế độ cùng làm | guided-free-creation.md (xác nhận giai đoạn 0–3), rồi tiếp từ giai đoạn 4 của pipeline.md |
| Người dùng đã chọn BGM | music-beat-sync.md (phân tích trước, dựng storyboard sau) |
| Theo mẫu Ink Press | toàn bộ template/TEMPLATE.md |
| Thiết kế storyboard | mẫu đoạn trong sequences/ (điền khung cả video trước); toàn bộ frontmatter của shots/; thẻ đã chọn thì đọc trọn |
| Triển khai từng cảnh | trọn thẻ cảnh + trọn mã demo chính xác theo "Mã tham khảo" + component tương ứng trong assets/lib/ |
| Thiết kế âm thanh | sound-design.md + sfx-sourcing.md (chọn, tải, giấy phép và ghi nguồn SFX từ Freesound) |
| Nghiệm thu | final-review.md + toàn bộ aesthetic-rules.md đối chiếu checklist (do subagent độc lập thực hiện) |
| Khi triển khai từng cảnh, viết manifest `src/workbench.ts` / props+schema của cảnh | workbench.md §2–3 (ví dụ mẫu `template/src/workbench.ts`) |
| Sau khi giao video (mở Motion Workbench) | workbench.md (`node workbench/scripts/open.mjs <dự án>`; tài liệu riêng của workbench ở `workbench/README.md`) |

## Cách dùng tài sản

- Component trong `assets/lib/` **copy vào dự án mới** rồi sửa tự do (không import từ thư viện này).
  Danh sách: PageCam (camera 2.5D cho trang — nền tảng của mọi cảnh "trang thật"), ClipCard (bọc
  video mp4 bên ngoài thành "thẻ nhân vật chính" được khung đường máy của thẻ cảnh điều khiển, có
  OffthreadVideo cross-fade lặp — tư liệu ngắn hơn cảnh thì nối tiếp liền mạch), DigitRoll,
  FlashCut, Caption, FlatPanel, VerticalTicker (tường cuộn vô hạn 3D),
  helpers (rand/shake/camera/motion). FlatPanel và helpers/camera cần các phụ thuộc
  `three` + `@react-three/fiber` + `@remotion/three`, phần còn lại chỉ cần remotion.
- `assets/scripts/capture-template.mjs` copy rồi sửa CONFIG ở đầu file (BASE/route/selector).
- **SFX dùng trực tiếp Freesound**: đọc `references/sfx-sourcing.md`, dùng
  `assets/scripts/sfx-source.py` để tìm và tải vào `public/audio/sfx/` của dự án video hiện tại.
  Mặc định CC0, khi cho phép ghi công có thể chọn thêm CC BY; khi tải phải đối chiếu lại giấy phép
  trên trang chi tiết, tự sinh danh sách nguồn, file ghi công, hash và số đo âm thanh. Cái tải về là
  bản xem trước MP3, không được gắn nhãn là âm thanh gốc không mất dữ liệu. Render chỉ đọc file cố
  định trong dự án. Thư viện SFX cục bộ dùng chung đã bị gỡ; âm thanh lịch sử của mẫu chỉ để chạy
  nguyên trạng, sản phẩm mới dù dùng mẫu cũng chọn âm từ Freesound, giữ ngữ nghĩa hành động và căn lại.
- `assets/audio/bgm/` giữ 5 bài BGM dự phòng, giấy phép xem `assets/audio/ATTRIBUTION.md`;
  quy tắc chọn SFX không thay thế việc chọn nhạc. Nhạc hay âm thanh người dùng chỉ định luôn được ưu tiên.
- Mã nguồn demo của từng thẻ trong `demos/`: demo cấp thành phẩm, tự chứa (phần dùng chung ở
  `demos/_fixtures/`: `Look.tsx` hệ hình ảnh, `Polish.tsx` chi tiết hoàn thiện, `Brand.tsx` brand mẫu
  trung tính gồm BrandMark/BrandWordmark/BRAND/PITCH…, một số import texture trang thật từ
  `demos/_textures/`), copy vào dự án Remotion là chạy; logo / chữ thương hiệu trong hình là brand
  mẫu, dùng cho sản phẩm của người dùng thì thay bằng logo và nội dung của họ; một số demo dùng
  `@remotion/motion-blur` (CameraMotionBlur), cần `npm i @remotion/motion-blur`, danh sách ở
  `demos/README.md`.
- `template/` dự án hoàn chỉnh render được: `npm install && npx remotion render
  src/index.ts AiflPromo out/promo.mp4`.
- **Kiểm thử (tự động xác minh trong repo, chạy sau khi thêm demo/component mới)**:
  - Unit test hàm thuần: `npm test` (vitest ở gốc repo, bao gồm mulberry32 / velocityAt / lagged /
    dampedSettle / handheld của `assets/lib/helpers`, khẳng định xác định).
  - Smoke test render demo: `python3 assets/scripts/smoke-render-demos.py` render frame đầu của
    mỗi demo có xuất thời lượng và khẳng định không crash (cần `cd template && npm ci` +
    motion-blur, chi tiết xem mục kiểm thử và xác minh trong `demos/README.md`).
  - Hồi quy Freesound ngoại tuyến: `python3 -m unittest discover -s assets/scripts -p "test_sfx_source.py"` (giấy phép, lưu nguồn, xử lý lỗi và đo âm thanh).
