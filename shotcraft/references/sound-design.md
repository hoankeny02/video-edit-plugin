Lưu ý: tiếng hiệu ứng brand đã cấm (xem `brand-kit/<brand>/brand.json > sfx` trong studio) thì không dùng.

# sound-design — Thiết kế âm thanh

Âm thanh là tài sản cấp timeline: quản lý tập trung bảng ghim frame SFX, component cảnh quay không nhúng âm thanh.
Làm mới và thay âm thống nhất tìm, tải từ **Freesound**, thao tác xem [sfx-sourcing.md](sfx-sourcing.md).
Repo không còn duy trì thư viện SFX dùng chung; âm thanh lịch sử của mẫu chỉ dùng để xem lại nguyên trạng và kiểm chứng hồi quy.

## 1. Phương pháp

1. Ở giai đoạn storyboard ghi lại hành động, chất liệu, thời lượng và âm sắc; timeline hình ảnh khoá rồi mới ghim SFX chính xác.
   Video khớp nhịp mà người dùng đã chỉ định BGM thì vẫn phân tích theo [music-beat-sync.md](music-beat-sync.md) trước rồi mới làm storyboard.
2. Trải BGM trước để định khung năng lượng, rồi ghim hành động riêng của khung hình. Trống mạnh tự nó đã có nhịp, không thêm impact lặp cho từng phách.
3. SFX chọn theo thể loại video và nguồn âm thật: whoosh (chuyển động máy), impact (chạm đất), riser (dẫn dắt),
   sparkle (hiệu ứng sáng), transition (chuyển cảnh), hành động có tính nhận diện thì lồng thêm foley thật.
4. Ứng viên nghe thử trong ngữ cảnh video thành phẩm. Lượt tải, điểm đánh giá, mô tả, dạng sóng là bằng chứng sàng lọc, không được viết thành "đã nghe".
5. Tải về `public/audio/sfx/` của dự án hiện tại, giữ kèm file `audio-manifest.json` và
   `FREESOUND-CREDITS.md`; Remotion chỉ đọc các file cục bộ cố định này, lúc render không kết nối mạng để tìm âm.
6. Bảng thời gian âm thanh được suy ra từ `SHOTS` và Workbench dùng lại; timeline thay đổi thì rà lại từng dòng, cuối cùng nghiệm thu theo
   hạng mục A của [final-review.md](final-review.md).

## 2. Chọn BGM và mix

Đường Freesound lo SFX. BGM giữ nhạc người dùng chỉ định hoặc phương án dự phòng trong `assets/audio/bgm/`,
giấy phép xem `assets/audio/ATTRIBUTION.md`, không được áp giấy phép SFX lên nhạc.

- Năng lượng nhạc nên khớp cấu trúc video. Video promo sản phẩm có thể ưu tiên thử nền điện tử trống rõ; yêu cầu về tông của người dùng được ưu tiên.
  Bài ứng viên ghép vào video thành phẩm nghe thử, tránh chọn nhạc không hợp khí chất sản phẩm chỉ vì "vui/hay".
- Âm lượng theo số đo thực của tư liệu. BGM 0,34 và SFX 0,2–0,6 trong mẫu chỉ là tham khảo lịch sử,
  `volume` là hệ số nhân, không phải độ lớn mục tiêu. Nhiều track chồng lên thì kiểm tra clipping và việc giọng/SFX có bị che không.
- Dùng `interpolate` làm fade-in/out đầu cuối; có lồng tiếng thì ở đoạn nói hạ nhạc xuống.
- BGM `<Audio>` riêng chịu điều khiển của inputProp `bgm` (mặc định true); video có BGM thì từ cùng một
  timeline giao hai bản có BGM / không BGM (giữ SFX). Render không BGM đa nền tảng dùng
  `--props=props-nobgm.json`, nội dung file `{"bgm":false}`.

## 3. Âm sắc và chọn tư liệu

### 3.1 Tổ chức từ khoá tìm kiếm từ khung hình

Quy tắc chọn tư liệu đầy đủ và CLI nằm ở [sfx-sourcing.md](sfx-sourcing.md). Trước hết làm rõ nguồn âm, chất cảm,
độ dài tấn công và đuôi, rồi mới tra Freesound; đừng chỉ dùng từ rộng như `click` hay `impact`.

| Khung hình | Ví dụ truy vấn | Trọng tâm sàng lọc |
|---|---|---|
| Thẻ bay vào / chuyển động máy | `short soft whoosh` | vị trí đỉnh tấn công, không có đuôi kéo quá dài |
| Thẻ giấy trượt vào / lật trang | `dry paper slide` / `single page turn` | tiếng giấy thật, hành động đơn |
| Công tắc / chạm nhẹ | `mechanical switch click` | chất cảm vật lý ngắn gọn, tránh âm báo |
| Wordmark chạm đất | `short cinematic impact` | cảm giác nặng, tần thấp không át BGM |
| Gõ chữ | `computer keyboard typing` | mật độ nhịp, độ dài đoạn, tạp âm nền |
| Lắp ghép và dư âm | `cinematic riser` / `subtle shimmer` | tăng dần có đến được điểm hạ cánh không, đuôi có tự nhiên không |

### 3.2 Ứng viên bắn liên tiếp phải kiểm tra trùng lặp trước

Hai tên hoặc hai Freesound ID có thể ứng với cùng một âm thanh. Dùng SHA-256 trong danh sách để phát hiện file giống nhau,
rồi nghe thử xác nhận khác biệt âm sắc; cùng một bản ghi ở các mã hoá khác nhau có thể có hash khác nhau. Không được coi bản
đổi tên của cùng một âm là mẫu đôi xen kẽ. Đừng tải cả thư viện, chỉ lấy ứng viên mà hành động hiện tại cần.

### 3.3 Hành động UI vẫn phải xét âm sắc từng cái

Điều S1 cấm là chất cảm âm báo tổng hợp kiểu game, không phải hành động bấm. Foley công tắc thật, màn trập, thuỷ tinh, giấy đều dùng được;
`confirmation tone`, `bleep`, `notification` thường là phản hồi tổng hợp, không được chọn chỉ vì
từ khoá tìm kiếm khớp. Video cố ý thể hiện "thông báo hệ thống" thì được dùng, nêu lý do kể chuyện trong bản ghi thiết kế.

Mô tả bản ghi nêu rõ nguồn âm và thiết bị là manh mối hữu ích; `made with my mouth`, `built-in mic`
có thể không phù hợp với video sản phẩm sạch. Tên thiết bị không bảo đảm chất lượng, vẫn phải kết hợp nghe thử trong video.

## 4. Kỹ thuật căn chỉnh

### 4.1 Ghim frame, thời lượng và âm lượng

- Bảng đăng ký trung tâm giữ dạng `{ from, src, volume }[]`, có thể mở rộng `durationInFrames`;
  mỗi dòng chú thích hành động tương ứng, lớp render dùng `<Sequence>` để gắn. Workbench suy ra các track từ cùng một bảng.
- Lấy `analysis` của file đã tải làm chuẩn, không được coi thời lượng/sample rate của file gốc ghi trên trang web là số đo thực của file xem trước.
  `get` tự phân tích; xử lý hoặc thay file xong thì chạy lại `analyze`, cập nhật manifest và hash.
- Âm hành động đặt cửa sổ phát tường minh, đặc biệt là mẫu dài >5s của bàn phím, môi trường và cơ khí.
  Sequence cắt sát thời lượng hành động; tạp âm nền rải kín đoạn tương ứng; reverb tự nhiên của impact được phép vượt qua điểm chạm, tránh cắt cứng.
- Tư liệu âm nhẹ có đỉnh dưới -12dB thì cân nhắc đổi ứng viên sạch hơn trước, hoặc xử lý rồi phân tích lại.
  Khi cần có thể dùng gain >1, nhưng hành vi xem trước và render có thể khác nhau, lấy số đo trên video thành phẩm để chống clipping.
- Công cụ cho ra đỉnh năng lượng RMS cửa sổ 10ms, sample peak và RMS tổng thể, **không phải LUFS hay true peak**.
  Tư liệu gõ nhiều nhịp hoặc tăng dần cần người chọn điểm hạ cánh theo ngữ nghĩa, không được máy móc coi đỉnh lớn nhất cả file là điểm hạ cánh của từng hành động.

### 4.2 Chống cảm giác súng máy khi bắn liên tiếp

Xen kẽ mẫu đôi, giảm bậc âm lượng (như 0,40→0,25), khoảng cách bám theo animation tăng tốc.
Dày đến mức không nghe rõ từng cái thì thu thành swoosh hoặc fade ra, không để nhiều đuôi dài chồng thành nhiễu.

### 4.3 riser→impact→sparkle: câu thức kết cảnh

Lắp ghép dẫn dắt thì khởi riser, chủ thể chạm đất thì ghim impact, dư âm thì lồng sparkle. Khoảng cách giữa ba
tính theo điểm hạ cánh thực của cảnh, từ Freesound chọn ba nguồn âm khớp; không dùng lại tên file hay số frame tuyệt đối của mẫu.
Có dùng câu thức này không là tuỳ storyboard, không ép mọi đoạn kết đều phủ cùng một kiểu âm thanh.

### 4.4 Rà lại sau khi làm lại hình

Thời lượng, thứ tự cảnh hoặc đỉnh hành động thay đổi thì rà lại cửa sổ âm thanh tương ứng và mọi điểm ghim phía sau;
chỉ chỉnh hình mà không kiểm âm thanh sẽ dẫn tới lệch. Chọn tư liệu có thể làm trước, ghim frame chính xác làm sau khi timeline khoá.

### 4.5 Ghim frame theo điểm bắt đầu của shot

Viết `SHOTS.<shot>.from + offset`, video khớp nhịp viết `beatF(n)`; dự án mới không viết số frame tuyệt đối trần.
Điểm bắt đầu cảnh đổi thì SFX tự đi theo, nhưng hành động bên trong cảnh đổi thì vẫn phải rà lại.

### 4.6 Căn âm-hình bù hai loại lệch (quy tắc cứng)

Ý đồ thiết kế là "đỉnh nguồn âm rơi đúng frame mục tiêu", từ ý đồ đến video thành phẩm có hai loại lệch, cả hai
không bù thì cộng dồn — repo này thực đo cú đánh nặng nhất trễ 0,27s, đọc ra rõ ràng là âm-hình không đồng bộ;
trong video khớp nhịp, lệch 2–3 frame là đủ khiến khán giả không nghe ra "cú này theo trống", động tác khớp nhịp
hợp lý bị đọc thành rung vô cớ (tiền lệ S5). Công thức thống nhất (tính bằng số thực, bước cuối làm tròn):

```
Sequence.from = frame đỉnh mục tiêu − frame độ trễ đỉnh nguồn âm − frame lệch track âm đầu ra
```

**Lệch thứ nhất: lệch track âm đầu ra cuối cùng (đo thực theo từng pipeline render).**
Toàn bộ track âm của video render ra có một độ trễ cố định so với hình. Nguyên nhân nằm ở **chuỗi mã hoá/đóng gói
đầu ra**, không phải hành vi của `<Audio>` hay `Sequence.from`: bộ mã hoá AAC có
encoder priming (mẫu khởi động đệm ở đầu), ở 48kHz giá trị điển hình 2048 samples
= 1,28f@30fps. AiflPromo của repo này đo thực click trễ 2032 samples,
impact 2066 samples (≈1,27–1,29f), khớp dấu vân tay priming; và track âm của sản phẩm render
(aifl-ref.mp4) có edit list (elst media time=0) không khai báo cắt phần đệm đầu này,
sau giải mã thể hiện thành độ lệch thật. Remotion chính thức theo dõi vấn đề cùng họ:
remotion-dev/remotion#7099.

- **Ghi theo pipeline, không ghi theo "video"**: độ lệch do bốn yếu tố quyết định: phiên bản Remotion + codec âm thanh +
  sample rate + container, giá trị đo thực được lưu hồ sơ cùng bốn yếu tố; bốn yếu tố không đổi
  thì dùng lại được, đổi bất kỳ cái nào phải đo lại. Lượng priming khác nhau theo bộ mã hoá (aac dựng sẵn của ffmpeg ≈1024,
  fdk-aac 2048, Apple ≈2112 samples), không được định sẵn hằng số.
- Thời promo-ink từng đo được **4f** (≈133ms/6400 samples), lượng vượt xa mức
  priming có thể giải thích, nguyên nhân chưa xác minh — chỉ giữ như dữ liệu cảnh báo
  "hằng số cũ không thể mang sang pipeline khác", không dùng làm khẳng định cơ chế.

Cách đo thực (làm sau render, cùng pipeline đo chuẩn một lần dùng chung được):

```bash
ffmpeg -i out/promo.mp4 -vn -acodec pcm_s16le /tmp/render-audio.wav
```

Lấy **file gốc** của 2–3 SFX sắc nhọn làm tương quan chéo chuẩn hoá với track âm render
(numpy `np.correlate` là đủ), vị trí đỉnh trừ số frame thiết kế chính là lượng lệch; nhiều đầu dò
có sai số dư nhất quán mới tính là đo chuẩn, chỉ đo một điểm thì có thể trúng đúng độ trễ đỉnh của chính nguồn âm.

**Lệch thứ hai: độ trễ đỉnh của chính nguồn âm (đo theo từng file).**
Nhiều tư liệu có đỉnh năng lượng không nằm ở đầu file (tấn công tăng dần, lấy hơi phía trước), căn theo đầu file tức là
đến muộn. Ví dụ đo thực: brush-write 2f, paper-slide 10f, ink-char sâu tới 24f.
Vị trí đỉnh định vị bằng đường bao năng lượng âm thanh, khi đưa âm mới vào kho thì ghi cùng max_volume
(xem 4.1; cùng một nguyên tắc với music-beat-sync §4 "tư liệu căn theo đỉnh nội bộ, không căn theo
đầu file").

Cài đặt ở lớp render — bảng SFX giữ nguyên schema `{ from, src, volume }` của §4.1,
việc tách ba khoản xảy ra trong biểu thức tính `from` (chuỗi kiểm toán đầy đủ, tuyệt đối không sửa tay số frame từng dòng):

```tsx
// Thực đo của pipeline này: Remotion 4.x + AAC 48kHz mp4, 2026-08-23, tương quan chéo hai đầu dò click/impact
const OUTPUT_AUDIO_OFFSET_F = 1.28;
const PEAK_F: Record<string, number> = { 'impact-deep-whoosh.mp3': 2 /* đo thực từng file */ };
const sfxFrom = (targetPeakF: number, src: string) =>
  Math.max(0, Math.round(targetPeakF - (PEAK_F[src] ?? 0) - OUTPUT_AUDIO_OFFSET_F));
// Cách viết trong bảng: { from: sfxFrom(SHOTS.outro.from + 35, 'impact-deep-whoosh.mp3'), src: …, volume: 0.55 }
```

Hai lưu ý về ranh giới:
- **durationInFrames không cộng độ lệch**: cửa sổ dịch sớm cả khối thì điểm đầu cuối
  về vị trí cùng nhau theo cảm nhận; kéo dài cửa sổ của âm kiểu cắt cụt (dùng durationInFrames tường minh để cắt mẫu dài)
  sẽ phát thừa nội dung đáng lẽ phải cắt.
- Chặn `Math.max(0, …)` nghĩa là điểm ghim trong khoảng 2f đầu video không thể bù hết,
  sai số dư ghi vào bảng nghiệm thu; trọng âm đầu video cố gắng đừng thiết kế trong 2 frame đầu.

Phía BGM tương tự nhưng vị trí ghi sổ khác: hằng số lưới nhạc nguồn `SOURCE_BEAT0` giữ giá trị thật của phân tích
không động đến, độ lệch đầu ra đặt hằng số riêng tham gia quy đổi `beatT`, xem music-beat-sync
§5b — hai nơi dùng chung một phương pháp đo thực bằng tương quan chéo.

Nghiệm thu: bù xong render lại, chạy lại tương quan chéo cho 2–3 đầu dò, sai số dư ≤0,5f là đạt.
