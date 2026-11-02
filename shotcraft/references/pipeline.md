# pipeline: quy trình sản xuất tám giai đoạn

Tám giai đoạn; các vấn đề về hướng đi không được đưa vào các giai đoạn dựng từng cảnh tốn kém.
Chi tiết thực nghiệm lấy từ tổng kết của nhiều video promo đã giao (video mẫu xem `template/`).

## Mục lục

- Giai đoạn 0: hiểu sản phẩm và ràng buộc thực thi
- Giai đoạn 1: hướng hình ảnh và styleframe
- Giai đoạn 2: ánh xạ tính năng sang cảnh
- Giai đoạn 3: storyboard và duyệt cho sản xuất
- Giai đoạn 4: thu thập tư liệu cuối
- Giai đoạn 5: triển khai từng cảnh
- Giai đoạn 6: thiết kế âm thanh
- Giai đoạn 7: duyệt cuối độc lập và giao

File này là quy trình đầy đủ của **chế độ tự do (agent tự quyết)**: các phán đoán ở giai đoạn 0–3 do
agent tự hoàn tất dựa trên nội dung dự án và ghi lại, không chờ người dùng xác nhận từng giai đoạn,
rồi đi liên tục vào giai đoạn 4–7. Mục đích, đối tượng, tính năng, tỉ lệ khung, âm thanh hay yêu cầu
dữ liệu mà người dùng đã đưa đều là ràng buộc cứng.

Dùng thẳng mẫu Ink Press thì không vào quy trình này, làm theo quy trình thay thế gốc của
`template/TEMPLATE.md`; khi tài liệu mẫu nhắc tới giai đoạn 4 thì chỉ mượn phương pháp thu thập tư liệu.

**Khi chế độ cùng làm vào file này từ `guided-free-creation.md`, đừng chạy lại từ đầu.** Quy trình đó
đã hoàn tất và xác nhận giai đoạn 0–3; đi thẳng từ giai đoạn 4 (thu thập tư liệu cuối), không hỏi lại
hay thiết kế lại.

Hai nguyên tắc thực thi (đã rút từ tổng kết thực chiến):

1. **Design spec cuối cùng và storyboard cùng tạo thành duyệt cho sản xuất.** Bảng storyboard nằm
   trong design spec (bốn cột `| # | thời gian | cảnh | hiệu ứng chính |`); việc duyệt không mở lại các
   vấn đề nghiệp vụ hay sáng tạo đã xác nhận, chỉ bổ sung những điểm chưa quyết cần cho triển khai.
2. **Nghiệm thu xuyên suốt, không phải giai đoạn cuối.** Mỗi tác vụ cảnh kết thúc bằng việc nhìn
   bằng mắt khung tĩnh `npx remotion still` (sản phẩm lưu theo phiên bản vào `out/qa/`), mỗi vòng sửa
   theo phản hồi đều render lại cả video. Giai đoạn 7 chỉ nâng bộ động tác xuyên suốt này thành báo
   cáo tự kiểm chính thức đối chiếu aesthetic-rules.md.

Ngoài ra về độ linh hoạt thứ tự: styleframe có thể làm trước bằng HTML và một ít tư liệu đã tiền
kiểm an toàn; điều quan trọng là **trước khi bắt đầu triển khai từng cảnh, tư liệu cuối phải được thu
thập theo storyboard đã chốt**. Hướng tư liệu sai mà để đến giai đoạn từng cảnh mới lộ ra thì cái giá
là cả bộ cảnh bị bỏ.

---

## Giai đoạn 0: hiểu sản phẩm và ràng buộc thực thi

Trước khi viết code video hay thu thập tư liệu cuối, chỉ đọc để kiểm tra định vị dự án, tính năng
chính, trạng thái trang, token hình ảnh, cách khởi động và rủi ro dữ liệu. Dựa vào bằng chứng của dự
án và mô tả sẵn có của người dùng, tạo brief sản phẩm và bảng quyết định từ yêu cầu tới thực thi,
nêu rõ mục đích, đối tượng, điểm bán cốt lõi, tính năng bắt buộc trình diễn, thời lượng/tỉ lệ
khung/ngôn ngữ, và ảnh hưởng thực tế của âm thanh và cách xử lý dữ liệu lên video này.

Ở chế độ tự do, agent tự phán đoán động cho các mục để trống và ghi vào design spec, không dừng để
xin xác nhận. Người dùng đã chỉ định BGM thì trước hết phân tích nhịp theo
`references/music-beat-sync.md`; chưa chỉ định thì agent chọn ở giai đoạn 6 theo sản phẩm và kênh
phát hành. Dữ liệu demo công khai dùng được sau khi xác nhận tính công khai; dữ liệu khách hàng, cá
nhân, nội bộ, khoá bí mật, thời gian thực hay nhạy cảm khác đều phải hư cấu, che hoặc đóng băng trước.

**Sản phẩm đầu ra**: brief sản phẩm; bảng quyết định từ yêu cầu tới thực thi; ràng buộc rõ ràng về dữ liệu và âm thanh.

---

## Giai đoạn 1: hướng hình ảnh và styleframe

**Mục tiêu**: dùng sản phẩm rẻ nhất để chốt bảng màu, font, cảm giác ánh sáng và khí chất đường máy
của cả video, để mọi tranh luận về hướng đi diễn ra trước khi viết dòng Remotion đầu tiên.

**Thao tác cụ thể**:

1. Dựa trên dự án hiện tại tạo tối đa 3 hướng bằng chữ. Mỗi hướng kèm một bộ **token tính cách
   chuyển động** (cách suy ra xem bảng "thương hiệu → thông số chuyển động" bên dưới), nhưng đừng
   đưa Ink Press thành lựa chọn cố định.
2. Agent dựa trên hình ảnh sản phẩm, mục đích và đối tượng để tự chọn hướng phù hợp nhất, ghi lựa
   chọn và đánh đổi vào design spec; không dừng chờ người dùng chọn.
3. Với hướng đã chọn, **không render video, không viết code Remotion**, viết một trang styleframe
   HTML/CSS thuần gồm 2–3 khung hình tĩnh 1920×1080.
4. Dùng Playwright/Puppeteer chụp để kiểm font, bảng màu, chất liệu, bố cục, ánh sáng và mật độ
   thông tin; easing và tốc độ đường máy vẫn xét theo token, mẫu trong `references/shots/` hoặc thử
   chuyển động ngắn. Nếu đã có quy chuẩn thương hiệu nghiêm ngặt hoặc video tham khảo rõ ràng, có thể
   ghi lý do rồi bỏ qua styleframe.
5. Nếu người dùng đưa video tham khảo: tải về, ffmpeg trích frame (`select=eq(n,…)` trích ~100
   frame, ghép contact sheet `tile=4x5`), phân tích motion breakdown từng animation/chuyển cảnh/hiệu
   ứng, viết thành bảng ba cột "thủ pháp | cách video tham khảo làm | đánh đổi" vào design spec,
   **áp dụng có chọn lọc, không ép dùng nguyên**. Ảnh tham khảo cũng vậy: nó mô tả cảm giác của "một
   loại cảnh", không phải mệnh lệnh phong cách cho cả video.

**Suy ra thông số chuyển động từ thương hiệu**. Đừng chọn easing/thời lượng theo cảm tính, trước
hết đặt thương hiệu lên hai trục, rồi bắt đầu từ preset gần nhất:

- **Trục năng lượng**: thấp (trầm ổn/premium/tổ chức) ↔ cao (thể thao/startup/giải trí), quyết định
  thời lượng, độ overshoot, biên độ squash;
- **Trục tông**: nghiêm túc (tài chính/y tế/enterprise) ↔ sôi nổi (tiêu dùng/mạng xã hội/trẻ em),
  quyết định đường đi thẳng hay cong, số lượng chuyển động phụ. Chính hình ảnh sản phẩm là bằng chứng
  (hình khối sắc nét → cảm giác kỹ thuật, bo góc + màu sáng → mềm mại sôi nổi); từ khoá thương hiệu
  người dùng nói miệng ghi đè suy luận từ hình ảnh.

| Preset (ngành) | Thời lượng chính @30fps | Easing vào | Overshoot | squash |
|---|---|---|---|---|
| Chuyên nghiệp đáng tin (fintech/enterprise/B2B) | ~21f | bezier(0,0,0.2,1) | 1.0 không nảy | 0 |
| Tinh tế cao cấp (xa xỉ/thời trang) | ~48f | bezier(0.4,0,0.6,1) | ≤1.02 | 0 |
| Sôi động táo bạo (thể thao/game/startup) | ~18f | bezier(0.16,1,0.3,1) | 1.12 | 0.25 |
| Sôi nổi vui vẻ (tiêu dùng/mạng xã hội) | ~27f | bezier(0.34,1.56,0.64,1) | 1.08 | 0.18 |
| Bình tĩnh quan tâm (sức khoẻ/giáo dục) | ~42f | ease-in-out đối xứng | 1.0 | ≤0.04 |
| Thân thiện gần gũi (doanh nghiệp nhỏ/cộng đồng) | ~26f | bezier(0.25,0.46,0.45,0.94) | 1.04 | 0.08 |

Cách dùng: chọn preset → tinh chỉnh theo hai trục → ghi token vào design spec. Hai điều tự kiểm:
① mô tả chuyển động của video bằng ba từ, có khớp từ khoá thương hiệu không; ② cùng một bộ token
phải điều khiển cả nhịp vào/chuyển cảnh/hold — một thương hiệu một giọng chuyển động, trộn hai bộ
sẽ thành đồ ghép. Lưu ý khi giá trị preset xung đột với tiền lệ cứng trong thư viện thì tiền lệ
thắng: chỗ cần nảy khi chạm đích thì y1 phải >1; "chuyên nghiệp đáng tin không nảy" chỉ nói các
động tác fade/trượt không có ẩn dụ chạm đích.

**Sản phẩm đầu ra**: styleframe của hướng đã chọn; token bảng màu/font/ánh sáng + token tính cách
chuyển động; (khi có video tham khảo) bảng motion breakdown.

**Lỗi hay gặp**:

- Dùng video render để đề xuất phong cách: quá đắt, và cái giá tâm lý khi đổi hướng cũng cao. Khung
  tĩnh là đủ để định tông.
- Áp động tác phong cách từ tham khảo một nhát cho toàn bộ: góc máy phong cách hoá quyết định theo
  từng cảnh (cảnh danh sách/xếp chồng dày thông tin thì nhìn chính diện dễ đọc hơn).

---

## Giai đoạn 2: ánh xạ tính năng sang cảnh

**Mục tiêu**: chọn ngữ pháp chuyển động phù hợp cho từng tính năng bắt buộc trình diễn, chưa viết
storyboard đầy đủ ở giai đoạn này.

**Thao tác cụ thể**:

1. **Trước hết liệt kê danh sách tính năng sản phẩm, rồi đối ứng từng cái với một cảnh.** Bỏ sót
   tính năng cốt lõi là phải làm lại; một thủ pháp hoạt hình (bay vào/xếp chồng/lật trang) cả video
   chỉ làm nhân vật chính một lần, đồng chất hoá là tín hiệu phải làm lại.
2. Quét frontmatter của toàn bộ thẻ trong `references/shots/`, theo mục đích, năng lượng, thời
   lượng đề xuất, giới hạn và trạng thái trang cần có mà chọn thẻ ưu tiên và dự phòng cho từng tính
   năng; agent tự chốt và ghi căn cứ.
3. Đọc trọn các thẻ đã chọn, và theo "Mã tham khảo" tìm đúng mã nguồn demo. Không có thẻ phù hợp
   thì có thể viết mới, nhưng phải nêu trong design spec phạm vi và rủi ro cần xác minh.

**Sản phẩm đầu ra**: bảng ánh xạ tính năng sang cảnh; tên thẻ, kiểu, mã demo và vị trí mẫu tham khảo đã chọn.

---

## Giai đoạn 3: storyboard và duyệt cho sản xuất

**Mục tiêu**: xếp các tính năng và cảnh đã ánh xạ thành một chuỗi cảnh hoàn chỉnh có đường năng
lượng, và chuyển thành kế hoạch triển khai cấp frame. Chế độ tự do do agent tự duyệt, không dừng chờ
xác nhận.

**Thao tác cụ thể**:

1. Trước hết xem trong `references/sequences/` có mẫu đoạn nào áp dụng được không; có thì theo quy
   trình điền khung của nó để phân đoạn và ngân sách frame, rồi xếp các cảnh đã ánh xạ thành: mở đầu
   năng lượng thấp → các đoạn tính năng xen vị trí thở → kết thúc năng lượng cao.
2. **Khi đã có BGM chỉ định**: trước hết ra bảng cấu trúc nhạc (điểm bắt đầu đầy năng lượng/số phách
   breakdown, xem music-beat-sync.md §2), mọi biên cảnh đều neo vào số phách, các hit mạnh nhất chia
   cho 2–3 slam lớn của cả video; đoạn breakdown tự nhiên là vị trí thở của thương hiệu.
3. Viết bảng storyboard đầy đủ: thứ tự cảnh, thời lượng, thông tin tính năng, trạng thái trang cụ
   thể, thẻ cảnh và kiểu, động tác chính, nguồn tư liệu, phụ đề, chuyển cảnh và SFX. Mỗi cảnh chỉ kể
   một hiệu ứng chính.
4. Khi xếp timeline **để sẵn ngân sách frame hold/rest**: chữ thương hiệu chốt xong hold ≥1s (30f),
   hiệu ứng hàng loạt kết thúc để tĩnh 0.5s, động tác chính của phần mở đầu ≥3s. Làm lại về nhịp
   chỉ một chiều: quá nhanh chắc chắn phải làm lại, làm chậm chưa bao giờ bị phủ nhận.
5. Agent kiểm storyboard khớp với brief sản phẩm, bảng quyết định, hướng hình ảnh và ánh xạ cảnh rồi
   tự duyệt, chuyển storyboard thành timeline cấp frame đưa vào kế hoạch triển khai:
   `| shot | from | duration | nội dung |` (video khớp nhịp thì from/to đều viết bằng `beatF(n)`), và
   chỉ định cho từng cảnh file nguồn cùng số frame nghiệm thu.

**Sản phẩm đầu ra**: design spec (gồm token phong cách + motion breakdown + bảng storyboard); timeline cấp frame.

**Lỗi hay gặp**:

- Không đối chiếu danh sách tính năng, xếp cảnh theo cảm tính: bỏ sót tính năng cốt lõi, thủ pháp
  hoạt hình đồng chất, cả hai đều phải làm lại.
- Mở đầu tham: thông tin mở đầu thà ít mà tập trung, một nhân vật chính, một vòng cung hành động trọn vẹn.
- Ngân sách thời lượng không tính chỗ thở: chuyển động nhét kín mọi frame, về sau bổ sung hold cho
  từng cảnh sẽ phải dịch frame toàn tuyến.

---

## Giai đoạn 4: thu thập tư liệu cuối

**Điều kiện tiên quyết**: design spec cuối và storyboard đã được duyệt. Chế độ cùng làm lấy xác nhận
của người dùng làm duyệt; chế độ tự do lấy việc agent hoàn tất kiểm tra nhất quán và ghi lại làm duyệt.
Một ít ảnh chụp an toàn đã lấy cho styleframe chỉ dùng để kiểm hướng, không được thay thế trực tiếp tư liệu cuối.

**Mục tiêu**: theo đúng storyboard cuối lấy đủ tư liệu trang thật cho mọi cảnh, gồm texture toàn
trang, lát cắt phần tử và bảng toạ độ, làm nền cho đường máy 2.5D và hoạt hình không gian trang.

**Thao tác cụ thể**:

1. Chạy dev server cục bộ của sản phẩm (sản phẩm desktop thì dùng công cụ chụp cửa sổ, cũng cho ra bộ ba).
2. Copy `assets/scripts/capture-template.mjs` vào dự án, sửa BASE_URL và selector, chạy một lần để
   ra bộ ba:
   - **Ảnh toàn trang 2x**: viewport 1920×1080, `deviceScaleFactor: 2`; trước khi chụp
     `document.fonts.ready` + 600ms settle, trang đồng bộ thời gian thực chờ thêm 1.5–2s.
   - **per-element cutout**: chụp từng phần tử theo selector ngữ nghĩa; phần tử nổi dùng nền trong
     suốt, cảnh cần "thẻ bay vào tấm nền trống" thì chụp thêm backplate trống.
   - **layout.json**: ghi bbox `{x,y,w,h}` của mỗi phần tử trong hệ toạ độ toàn trang và `pageH` của
     từng trang, để vị trí đích của chuyển động bay, vị trí mask và vùng vào dùng trực tiếp.
3. Hỗ trợ chụp lại tăng dần theo trang/phần tử. Nguồn dữ liệu sống thì trước hết đóng băng, hư cấu
   hoặc che theo cách xử lý dữ liệu ở giai đoạn 0, rồi mới thu thập cuối.

**Sản phẩm đầu ra**: `public/textures/` gồm ảnh toàn trang, lát cắt phần tử và backplate trống;
`layout.json`; script capture chạy lại được.

**Lỗi hay gặp**:

- Thu thập toàn bộ trước khi storyboard được duyệt: trạng thái trang và phạm vi tư liệu chưa định, sẽ phải thu thập lặp.
- Tự dựng HTML để dựng lại trang có sẵn: dựng lại mặc định dùng ảnh chụp thật; tự vẽ UI chỉ cho trường hợp không phải dựng lại.
- Không khoá nguồn dữ liệu sống, hoặc chỉ chụp cả trang mà không ghi toạ độ layout.

---

## Giai đoạn 5: triển khai từng cảnh

**Điều kiện tiên quyết**: phải có sẵn dự án Remotion chạy được (30fps, 1920×1080, `src/index.ts`
đăng ký Composition; dự án mới có thể khởi tạo bằng `npx create-video@latest` rồi copy component trong
`assets/lib/` vào; theo mẫu thì bắt đầu thẳng từ `template/`).

**Mục tiêu**: theo timeline cấp frame triển khai từng cảnh, mỗi cảnh xong là tự chứng minh chất
lượng — nghiệm thu bắt đầu ngay ở giai đoạn này, không để đến cuối.

**Thao tác cụ thể**:

1. **Mỗi cảnh trước hết tra tên rồi đọc ba lần** (quy tắc cứng, không được bỏ qua): kiểm tên thẻ
   và kiểu bằng file `references/shots/<nhóm>/<ten>.md` → đọc trọn thẻ tương ứng → theo "Mã tham
   khảo" của thẻ tìm và đọc trọn TSX demo chính xác → copy component tương ứng trong `assets/lib/`
   vào dự án. Demo là sự thật về thông số đã chỉnh (easing, tỉ lệ thời gian, thời điểm gỡ mask,
   cách tránh lỗi đã gặp đều nằm trong đó) — cho phép điều chỉnh thích ứng theo sản phẩm mục tiêu,
   nhưng tham số được mục "Lỗi đã gặp" của thẻ đánh dấu không được hạ chuẩn, chuẩn chất lượng chỉ
   tăng không giảm. Dựa vào tên thẻ và cách hiểu để viết mới = bỏ toàn bộ tích luỹ đã chỉnh, chất cảm
   thực đo kém một bậc.
2. **PageCam là nền tảng của mọi cảnh "trang thật"**: texture toàn trang + camera 2.5D theo
   keyframe + overlay trong không gian trang, children định vị theo CSS px của trang, cùng hệ toạ độ với layout.json.
3. **Nghiệm thu khung tĩnh (động tác tần suất cao nhất)**: mỗi cảnh trong kế hoạch ghi chết 2 số
   frame nghiệm thu, xong là chạy `npx remotion still src/index.ts <Comp> out/qa/<name>.png
   --frame=<N>`, tự nhìn bằng mắt kiểm bố cục/lộ lỗi/độ sắc nét chữ rồi mới coi là xong. Khung tĩnh
   lưu theo phiên bản lặp vào `out/qa/`, khi người dùng dán frame phản hồi thì đối chiếu thẳng được.
4. **Mỗi vòng sửa render cả video**: `npx remotion render src/index.ts <Comp> out/promo.mp4`, rồi
   dùng `ffmpeg -i out/promo.mp4 -vf "select=eq(n,…)"` trích frame then chốt từ video thành phẩm để
   xem lại. Thực tế là "sửa cảnh nào thì still mấy frame của cảnh đó, rồi render lại cả video", chi
   phí chấp nhận được và loại trừ bất ngờ ở mối nối.
5. Chuẩn bị công cụ nhỏ tự kiểm ở mức pixel: cắt phóng to xem độ sắc nét chữ (crop), diff pixel hai
   frame, đo bbox phần tử đối chiếu bố cục.
6. **Luật sắt render xác định**: cấm `Date.now()` / `Math.random()` / `new Date()` không tham số.
   Mọi giả ngẫu nhiên dùng seed cố định (mulberry32/hàm hash, seed suy ra từ index), đảm bảo tái lập
   được từng frame, giữa các lần render không rung.
7. Vừa làm vừa tự kiểm đối chiếu `references/aesthetic-rules.md` (không chờ giai đoạn 7): easing
   cần nảy khi chạm đích thì y1 phải >1, hiệu ứng sáng cắt vào bo góc, chữ mờ trong 3D thì kiểm
   đường rasterize trước (phóng to cấp bố cục bằng CSS `zoom`, không phải transform scale) chứ đừng
   chỉnh DoF.
8. Phản hồi người dùng chỉ đại từ mơ hồ ("tiêu đề đầu tiên") thì xác nhận đối tượng trước khi
   làm; sửa sai thì revert nguyên commit làm lại, không vá chồng trên bản sai — mỗi thay đổi một
   commit riêng để rollback sạch.
9. **Để sẵn giao diện cho Motion Workbench sau khi giao** (`references/workbench.md` §2–3): bảng thời
   gian chỉ viết một bản (`SHOTS` là nguồn sự thật duy nhất, bảng phụ đề / ghim SFX / điểm chuyển
   cảnh suy ra từ nó và `export`); tham số cấp ngữ cảnh của cảnh (chữ / màu / cỡ chữ / vị trí) làm
   thành props có giá trị mặc định, các thông số sống còn về nhịp giữ là hằng số; trong
   `src/workbench.ts` import các bảng đó, bổ sung `component` / `props` / `schema` cho từng đơn vị.
   Đường dùng mẫu đã có sẵn (`template/src/workbench.ts`), tự do sáng tạo thì bổ sung sau khi timeline
   chốt, trước khi giao chạy `cd workbench && npm run parity` để chứng minh việc tách không mất mát.

**Sản phẩm đầu ra**: commit từng cảnh; kho khung tĩnh `out/qa/`; mp4 render cả video mỗi vòng; manifest `src/workbench.ts`.

**Đầu ra giai đoạn**: video render cả video (mỗi vòng lặp một bản) + các khung tĩnh then chốt. Chế
độ tự do không dừng chờ xác nhận vì đầu ra này; khi người dùng chủ động phản hồi thì đưa vào vòng sau.
Người dùng có thể phản hồi bằng cách "chụp frame từ video thành phẩm rồi dán", hai bên đánh giá dựa trên frame.

**Lỗi hay gặp**:

- Giao lượt kiểm đầu cho người dùng: trước khi giao phải tự trích frame xem video; những lỗi kiểu
  "góc nhìn cảnh rất tệ, lại còn rung nhẹ" không nên do người dùng phát hiện.
- Bỏ qua mã demo, viết thẳng: thông số là kết quả của nhiều vòng phán quyết thực tế, bản viết mới gần
  như chắc chắn giẫm lại lỗi đã gặp.
- Video promo sản phẩm mặc định không thêm rung tay; nhiễu camera chỉ dùng khi muốn rõ ràng cảm giác phóng sự.
- Glint/bloom trang trí bắn hàng loạt: phần tử vào hàng loạt dựa vào chính chuyển động. Hiệu ứng sáng
  một điểm chất lượng cao thì được, bắn hàng loạt là rẻ tiền.
- Chữ mờ khi đẩy 3D: gốc là độ phân giải nguồn texture/đường rasterize, trước hết kiểm chuỗi tư
  liệu (texture 2x + CSS zoom + chụp riêng 4x cho phần tử then chốt), đừng đụng camera và độ sâu trường ảnh trước.
- Điểm đến của hoạt hình bay vào lơ lửng: phần tử phải rơi vào ô thật của bố cục trang (nhúng vào, về
  vị trí, xếp vào luồng cuộn), lơ lửng trên trang mà không chạm đích sẽ thấy giả.

---

## Giai đoạn 6: thiết kế âm thanh

**Mục tiêu**: BGM định khung năng lượng cả video, SFX ghim từng nhịp vào các keyframe của chuyển
động, âm sắc phù hợp thể loại "video promo sản phẩm" chứ không phải ngữ nghĩa sự kiện UI.

**Điều kiện tiên quyết (bài học đắt nhất về thứ tự)**: **chỉ bắt đầu sau khi timeline hình ảnh đã
khoá.** Hình ảnh động một lần thì bảng ghim frame phải đối lại toàn bộ. Nếu hình ảnh thực sự lại
đổi, động tác kết thúc cố định gồm "đối lại số frame SFX toàn bảng", lệch âm-hình là mục bắt buộc kiểm.

**Thao tác cụ thể** (chi tiết và tiền lệ xem `references/sound-design.md`):

1. Đọc `references/sound-design.md` và `references/sfx-sourcing.md`, theo hành động, chất liệu,
   thời lượng và âm sắc trong storyboard mà tìm SFX trên Freesound. Dự án mới không chọn âm từ mẫu
   hay thư viện cục bộ dùng chung. Mặc định CC0, khi cho phép ghi công có thể chọn thêm CC BY; độ liên
   quan và khớp nguồn âm là ưu tiên, lượt tải/số người chấm chỉ để tham khảo.
2. Dùng `assets/scripts/sfx-source.py get` tải vào `public/audio/sfx/` của dự án, đối chiếu giấy phép
   trên trang chi tiết, lưu `audio-manifest.json` và `FREESOUND-CREDITS.md`. Cái script tải là bản
   xem trước MP3, không coi là âm thanh gốc không mất dữ liệu; yêu cầu chất lượng gốc thì lấy theo
   quy trình trang nguồn hỗ trợ và đo lại.
3. **BGM**: đã chỉ định thì dùng tiếp phân tích nhịp từ trước; chưa chỉ định thì chọn theo hướng sản
   phẩm, có thể dùng bản dự phòng trong `assets/audio/bgm/`. Ứng viên bắt buộc phải đặt vào video
   thành phẩm để nghe thử, âm lượng theo số đo để chừa chỗ cho SFX/lồng tiếng. BGM do inputProp `bgm`
   điều khiển độc lập, từ cùng timeline giao hai bản có BGM / không BGM (giữ SFX).
4. Âm sắc xét theo thể loại và nguồn âm thực: whoosh đường máy, impact chạm đích, riser dẫn dắt,
   sparkle hiệu ứng sáng, transition chuyển cảnh; click/công tắc/vỡ phải có foley. Âm báo tổng hợp
   chỉ dùng khi có lý do kể chuyện rõ ràng.
5. **Bảng SFX trung tâm + ghim frame tương đối**: `{ from, src, volume }[]`, từng dòng chú thích hành
   động, `from` dùng `SHOTS.x.from + offset` hoặc `beatF(n)`, không viết số frame tuyệt đối trần;
   theo sound-design §4.6 trừ đi đỉnh nguồn âm và độ lệch track âm thanh đầu ra. Remotion dùng file cố định trong dự án.
6. Bản ghi phân tích khi tải dùng để định cửa sổ phát, độ lợi và đỉnh ứng viên. Mẫu hành động >5s
   phải cho `durationInFrames` rõ ràng, âm môi trường trải theo đoạn, reverb của impact giữ đuôi tự
   nhiên. Sau khi xử lý phân tích lại và cập nhật hash file cùng bản ghi sửa đổi; đỉnh năng lượng
   10ms không phải LUFS/true peak, cũng không tự động bằng điểm rơi ngữ nghĩa.
7. Chống cảm giác súng máy khi bắn liên tiếp: xen kẽ các mẫu khác nhau, giảm dần âm lượng, khoảng
   cách bám theo gia tốc hoạt hình, đoạn dày thu thành swoosh. Video nhịp trống mạnh chỉ cho SFX với
   hành động chỉ hình ảnh mới có, nhấn mạnh để dành cho số ít đỉnh trong storyboard.
8. Nghe thử trong ngữ cảnh video thành phẩm và kiểm đỉnh, xác nhận foley nghe được, không bị clip,
   không át lời nói cần thiết. Metadata và số đo không thể giả làm kết luận nghe thử; ứng viên chưa
   nghe thử thì ghi đúng như vậy.
9. Nếu storyboard dùng câu kết ba nhịp, dùng riser→impact→sparkle của Freesound bám theo hành động
   thực, không chép tên nguồn âm/số frame của mẫu. Tải thất bại không im lặng dùng thư viện cũ thay
   thế, chỉ thử lại các mục lỗi theo kết quả.

**Sản phẩm đầu ra**: video thành phẩm có tiếng; bảng ghim frame tương đối của SFX; âm thanh cố định
trong dự án, danh sách nguồn/giấy phép, file ghi công và bản ghi phân tích. Ghi công của tư liệu CC BY
được giao kèm, khi phát hành đưa vào phần mô tả hoặc ghi công trong video.

**Đầu ra giai đoạn**: render cả video có tiếng. Chế độ tự do tiếp tục vào duyệt cuối, không dừng chờ xác nhận.

**Lỗi hay gặp**:

- Hình ảnh chưa khoá đã ghim âm chính xác, thay đổi về sau bỏ sót việc kiểm lại SFX.
- Chỉ nhìn lượt tải mà chọn phải nguồn âm không khớp, hoặc coi âm báo tổng hợp là foley UI thật.
- Mẫu dài không đặt cửa sổ phát, hoặc chép độ lợi mà bỏ qua đỉnh của chính tư liệu.
- Coi bản xem trước MP3 là âm thanh gốc không mất dữ liệu, giấy phép chỉ giữ nhãn tìm kiếm, ghi công CC BY chỉ để trong dự án.
- Trực tiếp tham chiếu URL từ xa trong timeline render, mạng đổi làm video thành phẩm không tái lập được.

---

## Giai đoạn 7: nghiệm thu

**Mục tiêu**: nâng việc tự kiểm khung tĩnh/cả video xuyên suốt thành một lượt kiểm chính thức toàn
video, đồng thời xác minh video thành phẩm có thực hiện trung thực brief sản phẩm, bảng quyết định từ
yêu cầu tới thực thi, hướng hình ảnh, ánh xạ cảnh và storyboard đã xác nhận hoặc ghi lại theo chế độ
hiện tại; đối chiếu duyệt cuối và nguyên tắc thẩm mỹ ra báo cáo từng điều, rồi render cuối để giao.

**Thao tác cụ thể**:

1. Render cả video bản mới nhất, ffmpeg trích toàn bộ frame then chốt (mỗi cảnh ít nhất: giữa lúc
   vào, đỉnh động tác, sau khi chốt, ba frame). Video có BGM thì ở đây render ra hai bản — bản có BGM và
   bản không BGM (giữ SFX), bản không BGM dùng inputProp `bgm` đã chừa ở giai đoạn 6 để render từ
   cùng timeline: viết một `props-nobgm.json` (nội dung `{"bgm":false}`) rồi
   `npx remotion render … --props=props-nobgm.json` (đáng tin trên mọi nền tảng; macOS/Linux cũng
   có thể inline `--props='{"bgm":false}'`, shell Windows sẽ gỡ dấu nháy kép của JSON inline nên bắt
   buộc dùng file). Không tạo dự án khác, không dùng ffmpeg tách track ở hậu kỳ. Đặt tên phân biệt
   (như `promo.mp4` / `promo-nobgm.mp4`).
2. **Duyệt cuối độc lập (bắt buộc)**: cử một subagent ngữ cảnh sạch làm bên thứ ba duyệt. Không đưa
   cho nó lời biện hộ trong quá trình làm, lịch sử sửa hay gợi ý "chắc đạt", chỉ đưa: video thành phẩm
   bản mới nhất (video có BGM gồm cả hai bản, để kiểm A8), các frame then chốt đã trích, chế độ sáng
   tạo, brief sản phẩm, bảng quyết định từ yêu cầu tới thực thi, hướng hình ảnh/token đã xác nhận hoặc
   ghi lại, styleframe hoặc lý do bỏ qua, ánh xạ tính năng sang cảnh, tên thẻ và kiểu cụ thể, mã demo
   TSX chính xác định vị từ tài liệu thẻ, storyboard cuối, các thẻ cảnh quay đã chọn,
   `references/final-review.md` và `references/aesthetic-rules.md`.
3. Bên duyệt theo `final-review.md` kiểm mục tiêu sản phẩm, đủ tính năng, nhất quán hướng hình ảnh,
   độ trung thực thẻ/kiểu, nhất quán storyboard, an toàn dữ liệu, đồng bộ âm-hình và chất lượng kỹ
   thuật hình ảnh. Xem frame + xem video từng cảnh, ra kết luận kiểu "F2 ✗ (frame 340 thiếu tính
   năng đồ thị tri thức đã xác nhận)" hoặc "Q2 ✗ (frame 615 chữ mờ)", mỗi lỗi kèm số frame/ảnh chụp
   kiểm lại được. Việc điều chỉnh thẻ cho phù hợp không đòi giống pixel với mẫu, nhưng phải giữ ngữ
   pháp chuyển động, các thời giá then chốt, tham số "lỗi đã gặp / điểm sống còn" và kiểu cụ thể người dùng đã gọi tên.
4. Tự kiểm cấp nội dung: mỗi cảnh hỏi "cho thêm thông tin mới gì", cảnh lặp/tagline lặp thì xoá;
   viết lại chữ theo hình ảnh cuối, đoạn thuần hoạt hình cũng phải có caption thuyết minh, không để đoạn câm.
5. Duyệt cuối căn âm-hình: phát lại từng SFX theo frame, xác nhận không lệch (nếu timeline còn đổi
   sau giai đoạn 6 thì đối lại trước rồi mới kiểm). Video khớp nhịp thì theo music-beat-sync.md §5
   đo lại sau render, mọi điểm cắt sai số ≤3f mới đạt.
6. Các mục sửa trong báo cáo quay lại vòng nhỏ giai đoạn 3/5/6: lệch phương án hoặc storyboard quay về
   giai đoạn 3, lỗi triển khai hình ảnh về giai đoạn 5, lỗi âm thanh về giai đoạn 6; đến khi checklist
   đạt mới render cuối ra video. Render cuối lặp lại bước 1 với hai bản — video có BGM giao bản có BGM
   / không BGM, bản không BGM giúp người dùng hậu kỳ tự phối nhạc hoặc dùng nhạc của nền tảng.

**Sản phẩm đầu ra**: báo cáo duyệt độc lập (final-review + checklist aesthetic-rules + bằng chứng
theo số frame) + video render cuối (hai bản có BGM / không BGM).

**Vật phẩm giao**: báo cáo duyệt + hai bản video (có BGM + không BGM).

Sau khi giao, chủ động chạy `node workbench/scripts/open.mjs <thư mục dự án>` để mở Motion Workbench
(trình duyệt tự tách video thành nhiều track, người dùng chỉnh trực quan rồi xuất thẳng; xem
`references/workbench.md`). Cách nói với người dùng xem mục "Giao cuối" trong `SKILL.md`.

**Lỗi hay gặp**:

- Coi nghiệm thu là "việc chỉ làm lúc cuối": giai đoạn này chỉ là thu lại. Nếu năm giai đoạn trước
  không tự kiểm khung tĩnh thì khối lượng lỗi dồn ở đây sẽ làm checklist mất ý nghĩa — nghiệm thu
  xuyên suốt là khuôn mẫu.
- Báo cáo tự kiểm thành "toàn ✓": người dùng sẽ đọc rõ từng chữ trên màn hình và tự chụp frame so
  sánh — mỗi kết luận trong báo cáo đều nên kèm số frame/ảnh chụp kiểm lại được.
- Agent làm tự ra báo cáo duyệt: thiên kiến xác nhận không tránh được, duyệt bằng subagent độc lập
  không được bỏ.
- Chỉ xét "có đẹp không" mà không xét "có đúng chuẩn sản xuất của chế độ hiện tại không": bỏ sót
  tính năng, lệch hướng hình ảnh, dùng sai kiểu thẻ và dữ liệu chưa được xác nhận đều là duyệt cuối thất bại.
