# Motion Workbench: tinh chỉnh trực quan sau khi giao video thành phẩm

`workbench/` là một workbench trên trình duyệt theo kiểu phần mềm dựng (timeline nhiều track + thư viện tư liệu + bảng thuộc tính + xem trước
Remotion theo thời gian thực + xuất một chạm). Sau khi render ra video thành phẩm, skill **chủ động mở nó**, người dùng không cần quay lại sửa tsx trong mã mà vẫn có thể:
dời một cảnh, kéo dài một đoạn dừng, sửa một câu chữ trên thẻ chữ, đổi một SFX, đổi tốc độ một đoạn, sửa xong xuất thẳng MP4.

**Thời điểm kích hoạt**: ở mọi chế độ, sau khi giao video thành phẩm, chạy lệnh dưới đây mở workbench và báo địa chỉ cho người dùng, rồi mới nói
các bước 1-2-3 của "kết thúc giao hàng" (xem `SKILL.md`). Đừng đợi người dùng hỏi.

```bash
# Chạy ở thư mục gốc của skill; <thư mục dự án video> = tầng có package.json / remotion.config.ts
node workbench/scripts/open.mjs <thư mục dự án video>
# → liên kết src/ và public/ của dự án → tạo chỉ mục → khởi dev server (5198) → mở trình duyệt và tự nhập video thành phẩm
```

Lần đầu sẽ tự `npm install` (một lần, khoảng 1 phút). Dev server chạy nền thường trú, dừng bằng `kill $(cat workbench/.dev.pid)`.

## 1. Ba tầng khả năng chỉnh sửa: cái gì sửa được, mã phải đáp ứng gì

Workbench tách video thành các clip (Project → Track → Clip), mỗi clip có ba tầng có thể chỉnh sửa:

| Tầng | Người dùng sửa được gì | Yêu cầu với mã chuyển động |
|---|---|---|
| **Thời gian và lớp** (clip nào cũng có) | Điểm bắt đầu / thời lượng (vượt độ dài gốc thì freeze frame đuôi) / đổi tốc độ 0,25×–4× / điểm vào cắt / độ mờ đục / scale / dịch chuyển / đổi track / ẩn cả lớp | Component là hàm thuần của `useCurrentFrame()`, mọi tween đều clamp, không có `Date.now`/`Math.random` — luật sắt thứ 9 của skill này đã bảo đảm. **Các demo hiện có (150 trong 152 tự động nối vào, xem §4) và mọi cảnh của video thành phẩm không cần sửa gì** là lên track được |
| **Nội dung và kiểu dáng** (bảng thuộc tính) | Câu chữ / màu / cỡ chữ / vị trí / công tắc / enum, chỉnh trực quan từng mục | Component để lộ tham số cấp ngữ cảnh dưới dạng **props có giá trị mặc định**, và cho ra `schema` (danh sách trường, xem §3). Hằng số `CONFIG` ở đầu demo không đổi thì không chỉnh được — chỉ động được thời gian/lớp |
| **Nhập có tách** (tách video thành nhiều track một chạm) | Mỗi cảnh / chuyển cảnh / phụ đề / SFX thành một đoạn riêng, dời, xoá, sao chép riêng | Dự án video cung cấp bản kê `src/workbench.ts` (§2), bảng thời gian **cùng nguồn** với Main.tsx, nhập vào không sửa gì thì render ra chính là bản gốc |

Các cảnh của video thành phẩm được liên kết vào dự án bằng symlink `@kbsrc`, tách theo các bảng `SHOTS`/`SFX_CUES`/`WIPE_TIMES`;
tham số hoá từng cảnh thì viết tay cho mỗi cảnh một thẻ `kscene-sNN`.
Cách làm của shotcraft: 150 component demo đều được **nối nguyên trạng** (không sao chép tham số hoá từng cái, tránh phải duy trì hai bản),
khả năng chỉnh từng cảnh của video thành phẩm do **`schema` trong bản kê** khai báo — nên "video sau này có sửa được từng thuộc tính không"
phụ thuộc vào việc lúc làm có viết component cảnh quay theo §3 hay không, chứ không phải sửa workbench sau.

## 2. Bản kê nối dự án video `src/workbench.ts`

Xuất một hằng số `WORKBENCH`, cấu trúc như sau (kiểu TypeScript ở `workbench/src/cards/manifest.ts`, file
dự án không cần import, cấu trúc tương thích là được):

```ts
export const WORKBENCH = {
  name: 'Ink Press · AIFL promo',
  fps: 30, width: 1920, height: 1080,
  total: AIFL_TOTAL,                 // tổng số frame của video thành phẩm
  background: '#f2eee6',             // màu nền của AbsoluteFill ngoài cùng trong Main
  revision: undefined,               // số phiên bản tuỳ chọn; không cho thì dựa vào hash nội dung bản kê để xét "có phải cùng một bản video không"
  shots: [                           // cảnh: from/duration ứng một-một với <Sequence> (frame tuyệt đối)
    { id: 'morning', label: 'S1 Mở đầu nét mực', from: 0, duration: 220, component: SceneOpen },
    { id: 'card1', label: 'Thẻ chữ ①', from: 220, duration: 55,
      component: TitleCardUnit,                     // component nhận props
      props: { text: 'All your team’s research, *one* place to go.' },  // giá trị thực trong video thành phẩm
      schema: [{ type: 'textarea', key: 'text', label: 'Câu chữ', default: '' }],
      durationProp: 'duration',                     // tiêm thời lượng clip vào prop này (fade-out đuôi đi theo)
      cardId: 'title-card', cardName: 'Thẻ chữ' },  // bốn thẻ chữ dùng chung một thẻ
    …
  ],
  transitions: [...],                // lớp chuyển cảnh (chớp trắng / dải sáng), cấu trúc tương tự trên
  captions: [...],                   // phụ đề / thanh thuyết minh
  overlays: [...],                   // lớp chồng thường trú cả video (lưới / vignette)
  sfx: SFX.map(s => ({ from: s.from, duration: 90, src: `audio/${s.src}`, volume: s.volume })),
  bgm: [{ from: 0, duration: TOTAL, src: 'audio/bgm.mp3', volume: 0.34 }],
  order: ['transitions', 'captions', 'overlays'],   // thứ tự z của lớp chồng (trên→dưới), mặc định là vậy
  original: AiflMain,                // composition gốc, để đối chiếu parity
};
```

**Mức tham số hoá của ví dụ mẫu**: sáu cảnh của mẫu + thẻ chữ + thanh thuyết minh đều xuất `*_DEFAULTS` (câu chữ / cỡ chữ / bảng màu) và đọc theo props
có giá trị mặc định, schema trong bản kê tham chiếu thẳng cùng một đối tượng — sửa trong bảng thuộc tính chính là giá trị trên màn hình, easing / giá trị thời gian / keyframe máy quay không để lộ.
Hằng số cảnh trong demo (`CONFIG` / `const` ở đầu file) theo mô hình này tách thành `DEFAULTS + Partial<typeof DEFAULTS>` là nối được.

**Nguyên tắc cùng nguồn**: mỗi bảng trong bản kê đều `import` từ Main.tsx (`SHOTS` / `CAPTIONS` / `SFX` / bảng câu chữ thẻ chữ),
không chép tay bản thứ hai. Ví dụ: `template/src/workbench.ts` + `template/src/aifl/Main.tsx`
(`AIFL_SHOTS` / `TITLE_CARDS` / `CAPTIONS` / `SFX` / `FLASH_CUTS` / `sfxDuration` đều `export`,
render và bản kê dùng chung một dữ liệu).

**Căn cứ phiên bản**: khi mở bằng `?import=project`, `source` đã lưu và `manifestKey(bản kê)` khác nhau mới nhập lại. key = tên + tổng số frame + `revision`,
không ghi `revision` thì dùng hash nội dung bản kê (bảng thời gian / label / props / cấu trúc nhóm đơn vị→thẻ / displayName của component / bảng SFX) — đổi vị trí cảnh, câu chữ,
SFX hoặc đổi component đều coi là phiên bản mới; bản lưu cũ bị ép vào ngăn xếp hoàn tác, ⌘Z có thể lấy lại.

**Quy tắc nhóm**: các đơn vị cùng `cardId` (hoặc cùng tham chiếu `component`) dùng chung một "thẻ đơn vị video thành phẩm",
trong thư viện tư liệu chỉ xuất hiện một lần, có thể kéo thêm một bản lên track; `label` là tên hiển thị trên track thời gian (Việt/Anh đều được: workbench mặc định giao diện tiếng Anh, khi hiển thị thì dịch nhãn sang ngôn ngữ giao diện hiện tại theo từ điển `workbench/src/i18n.ts`, không tra được thì hiển thị nguyên). id thẻ là
`proj:<kind>:<cardId|id đơn vị đầu tiên>`; `cardId` tường minh trùng id đơn vị đầu tiên của nhóm khác (hoặc id đơn vị bị lặp) thì
nhóm xuất hiện sau thêm hậu tố `~2` và cảnh báo ở console — hãy đổi id đơn vị hoặc viết `cardId` tường minh, đừng dựa vào hậu tố.

**Đường dẫn tư liệu**: `sfx[].src` v.v. đều tương đối so với `public/` của dự án (workbench liên kết `public/*` của dự án vào
`public/` của mình). Ký hiệu `*từ*` trong câu chữ phụ đề/thẻ chữ là DSL từ nhấn mạnh của thẻ chữ Ink Press (`parseWords`),
dự án khác có thể tự định DSL, miễn props là chuỗi/số/boolean là vào được bảng thuộc tính.

## 3. Viết cảnh quay thế nào khi làm video mới (để nó "sau này sửa được")

Khi triển khai từng cảnh ở giai đoạn 5 của pipeline:

1. **Tham số cấp ngữ cảnh → props (có giá trị mặc định)**: câu chữ, màu, cỡ chữ, vị trí, công tắc, dữ liệu (nhiều mục dùng DSL văn bản
   từng dòng). **Điểm sống còn của nhịp giữ là hằng số** (thời lượng bật vào, khoảng so le, đường cong easing, đường đi máy quay) — chúng quyết định
   phẩm chất chuyển động, để lộ ra ngược lại dễ chỉnh hỏng.
2. **Prop kiểu `duration`/`dur` phải được dùng thật** (fade-out đầu ra tính theo nó), khai báo `durationProp` trong bản kê,
   clip kéo dài thì fade-out sẽ dời theo chứ không đứng yên ở chỗ thời lượng cũ.
3. **Bảng thời gian chỉ viết một bản**: `SHOTS` trong `timeline.ts`/`Main.tsx` là nguồn sự thật duy nhất, ghim frame SFX, bảng phụ đề,
   điểm chuyển cảnh đều suy ra từ nó và `export`; `workbench.ts` chỉ import + bổ sung component/schema.
4. **Hàm thuần, tất định**: không đọc `useVideoConfig().durationInFrames` để đưa ra giả định thời gian tuyệt đối (họ motion-lab
   dùng chuẩn hoá `useT()` là ngoại lệ và được workbench xử lý đúng: clip kéo dài = animation chậm lại).
5. Trước khi giao chạy một lần `npm run parity` (§5) để xác nhận tách không mất mát.
6. **Xem trước phải chạy nổi**: Player là ghép thời gian thực, không như render phải chờ rasterize xong từng frame rồi mới chụp. Mặt phẳng khổng lồ
   (vài nghìn px vuông) gradient theo chương trình / `backdrop-filter` đặt trong lớp 3D như PageCam đổi `zoom` mỗi frame,
   Chrome rasterize không theo kịp thì cả khối lúc có lúc không — mặt bàn kim loại ở S3 của mẫu Ink Press từng vì vậy mà chớp loạn trong xem trước,
   các cảnh còn lại cả video 0 lần bất thường (đo bằng CDP screencast từng frame xung độ sáng). Loại nội dung vẽ lại thuần trang trí này dùng
   `getRemotionEnvironment().isRendering` rẽ nhánh: render dùng hiệu ứng gốc, xem trước dùng màu đơn / bản thay nhẹ hơn, hình học
   và thời gian không đổi (`METAL_PREVIEW` trong `SceneFlyIn.tsx` là ví dụ). parity chỉ so kết quả render nên vẫn đúng.

Loại trường schema: `text` / `textarea` / `number` (min/max/step/unit) / `slider` / `color` /
`select` (options) / `boolean`, định nghĩa ở `workbench/src/cards/types.ts`.

## 4. Thư viện chuyển động (demos/) trong workbench

`scripts/gen-index.mjs` quét `demos/<loại>/<thẻ>/<component>.tsx`, hễ xuất `<component>: React.FC` (không có props
bắt buộc) thì nối thành một thẻ (150 trong 152 tsx được nối: `ClipCardLooping` cần tư liệu mp4 thật,
`page-waterfall-wall/VerticalTicker` là component phụ trợ, hai cái này bị bỏ qua); tên/phân loại/mô tả một câu lấy từ thẻ cảnh quay trong `references/shots/`
(đối chiếu theo tên thẻ bằng `ls references/shots/*/<ten>.md`), xem trước dùng Player lặp thời gian thực.
Chuỗi lấy thời lượng: `*_DURATION|*_DUR` mà demo xuất → `NNNf` trong "Thời lượng:" của md thẻ cảnh quay → `const *DUR*` trong
file → mặc định 150f; nguồn ghi ở `DEMO_MODULES[].durationSource`, clip lên track thì cắt được bất cứ lúc nào.
Schema của toàn bộ demo đều rỗng (thời gian/lớp sửa được, thuộc tính không sửa được) — muốn chỉnh tham số từng thuộc tính thì theo §3 đưa CONFIG
thành props, thêm `export const schema`… hiện chưa tự động đọc, thuộc điểm mở rộng sau này.

Workbench có sẵn 4 thẻ gốc đã tham số hoá: chữ chung, thẻ chữ Ink Press, thanh phụ đề thuyết minh,
chuyển cảnh chớp trắng ấm (`workbench/src/cards/inkpress/`, nguồn từ component của template, chuyển động giống từng chữ,
mở câu chữ/màu/cỡ chữ).

## 5. Xuất, Studio và kiểm chứng không mất mát

- **Xuất video thành phẩm**: nút "Xuất video" trên thanh trên → khởi Remotion CLI trong dev server để render dự án hiện tại (`workbench/exports/`).
  Trước khi render sẽ đồng bộ `public/` đã giải tham chiếu sang `.render-public/` (máy chủ tĩnh của Remotion từ chối phục vụ symlink).
  `remotion.config.ts` cùng chuẩn với template: frame jpeg, ANGLE GL, đồng thời 4.
- **Remotion Studio**: `cd workbench && npm run studio` — `Main` (dán JSON dự án), `ProjImported`
  (video vừa nhập), `ProjOriginal` (composition gốc) + mỗi thẻ một composition (schema tự động chuyển thành Zod, chỉnh tham số bằng Inspector chính thức).
- **Kiểm chứng không mất mát**: `npm run parity -- --frames 150,240,470,1000` render PNG cùng frame của `ProjImported` và `ProjOriginal`
  rồi so từng pixel (cần python3 + Pillow), pixel khác biệt < 0,1% coi là nhất quán. Mã thoát 0 nhất quán / 1 có khác biệt /
  2 không kết luận được (thiếu Pillow, so sánh không chạy) — sẽ không "xanh giả". Sửa bản kê hoặc bảng thời gian của Main.tsx thì chạy một lần.

## 6. Giới hạn đã biết

- Cùng track cho phép clip chồng nhau (phân tầng biểu diễn bằng nhiều track); đổi tốc độ là ánh xạ lại đều (không có đổi tốc độ theo đường cong).
- Thư viện thẻ (demo / thẻ gốc) biên soạn theo 30fps (`CARD_FPS`), thẻ đơn vị video thành phẩm theo fps của bản kê video thành phẩm (`CardDef.sourceFps`);
  fps của dự án khác thì kéo thẻ lên track sẽ đổi thời lượng theo `clipDefaultsFor` và đổi tốc độ ngược lại, tốc độ phát không đổi; thẻ media
  (video / âm thanh / ảnh, `timing: "realtime"`) chỉ đổi thời lượng, không đổi tốc độ. Freeze không đổi `useVideoConfig().fps`,
  trong thẻ nếu dùng `spring({fps})` v.v. tính thời gian theo giây thì ở dự án không phải 30fps nhịp sẽ lệch — bảng thuộc tính sẽ nhắc, đơn vị video thành phẩm không bị ảnh hưởng
  (fps khớp với dự án). Timecode / số giây của đoạn / phần dư xem trước đều tính theo fps của dự án.
- `open.mjs` chỉ khởi động lại dev server do chính nó khởi (`.dev.pid` + đối chiếu dòng lệnh tiến trình);
  cổng bị server khởi tay chiếm thì báo lỗi rồi thoát, vì bí danh `@proj` được chốt khi vite khởi động, làm mới không đổi dự án.
- Clip âm thanh khi nhập bị cắt theo tổng độ dài video thành phẩm (`<Sequence>` vượt quá đuôi composition trong bản gốc vốn đã bị cắt).
- Texture thang xám mà thẻ demo cần (`textures/live/*.png`): dự án tự có `public/textures` thì lấy dự án làm chuẩn,
  nếu không workbench dự phòng bằng cách liên kết `demos/_textures`; texture dự án và texture demo trùng tên khác ảnh thì xem trước demo sẽ "đổi giao diện".
- `src/` của dự án được đóng gói vào workbench bằng symlink, `react`/`remotion` rơi vào node_modules của workbench
  (remotion 4.0.484 / React 19); dự án nếu dùng gói ngoài `@remotion/three`, `three`, `@remotion/motion-blur`,
  `@remotion/google-fonts` thì cài trước phiên bản giống nhau trong `workbench/`.
