---
name: card-flip-reveal
Mô tả: Lật mặt thẻ tính năng 3D để lộ kết quả — thẻ lật 180° quanh trục Y, giao diện mặt trước khi lật tới cạnh mỏng nhất thì có một vệt sáng dịch chuyển theo góc lướt qua, mặt sau lộ ra con số kết luận cỡ lớn, lần lượt lệch nhịp quét qua cả hàng
Dùng cho: Kể chuyện theo cặp "tính năng → thành quả": một hàng thẻ tính năng lần lượt lật ra chỉ số/kết luận của từng thẻ; thẻ chuyển cảnh cấp phần tử
Thời lượng: toàn bộ 150f (~5s, gồm hold); mỗi thẻ 4f chuẩn bị + 16f lật + ~10f lò xo ổn định, ba thẻ lệch nhịp 12f
Năng lượng: khá cao
Nhãn: data
---

## Ý đồ
Trong thư viện, thẻ "lật" đã có wipe-transitions kiểu rèm cuốn (từng lá lật mặt, kể chuyện đổi trang).
Thẻ này là **lật mặt theo ngữ nghĩa**: hai mặt của một tấm thẻ là một cặp nhân quả — mặt trước là giao diện tính năng,
mặt sau là con số kết luận mà nó mang lại. Bản thân động tác lật
chính là câu trả lời cho "vậy thì sao?", cú pháp chuẩn của đoạn bento kiểu Apple. Lệch nhịp 10f từng thẻ quét qua
cả hàng, ba thẻ ba nhịp số đọc thành "báo thành quả liên tiếp".

## Cốt lõi chuyển động
- perspective 1600px + transformStyle preserve-3d; hai mặt mỗi mặt
  backfaceVisibility hidden, mặt sau xoay sẵn rotateY(180°)
- Lật ba đoạn: 4f chuẩn bị (ngả ngược ra sau −10°, ease-out) → 16f
  bezier(0.55,0,0.3,1) tăng tốc lật tới 194° (vượt 14°) → lò xo vật lý
  (damping 15) hạ về 180°; trong lúc lật translateZ nhấc lên 60px (đường bao sin)
- **Ánh sáng**: mặt được tô theo góc lệch khỏi chính diện (`(1−|cos θ|)` làm tối, mặt tối 0.55 /
  mặt sáng 0.4); ở cạnh bên trong khoảng 56°→124° có một dải sáng hẹp dịch theo góc từ trái thẻ sang phải,
  cường độ theo đường bao tam giác đạt đỉnh ở 90° (khoảnh khắc mỏng nhất) — highlight gắn với góc mới đọc thành "ánh sáng quét
  qua mặt đang xoay", đó là chiếu sáng vật lý, không phải hiệu ứng glint bổ sung
- **Hai mặt tương phản**: demo mặt trước là thẻ tính năng tối (nền graphite tối), mặt sau là thẻ kết luận
  trắng sứ — lật mặt = từ tối sang sáng, ba thẻ lật xong khung hình từ một hàng thẻ tối thành một hàng poster số
  trắng; số 158px ở mặt sau khi chốt thì thu 1.08→1, nhãn kết luận trồi lên trễ 4f, thanh đối chiếu
  "trước / sau khi dùng" ở phía trên rút ngắn sau khi chốt
- Không gian: thẻ đứng trên sàn gương tối, mỗi thẻ có một bóng phản chiếu dọc lật đồng bộ
  (mặt nạ mờ dần 26%, opacity 0.22), bóng tiếp đất co giãn theo độ rộng hình chiếu |cos θ|
- Lệch nhịp delay 12f/thẻ; lật xong hết thì đứng yên thật sự ≥40f (demo 72f rồi hold 78f),
  camera suốt từ 1→1.03 đẩy gần cực chậm

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng lật | 4f chuẩn bị + 16f lật + ~10f lò xo | <14f không thấy khoảnh khắc cạnh bên; >28f đọc thành xoay từ từ; bỏ chuẩn bị thì đọc thành bị bật ra chứ không phải "lật" |
| Vượt | 194°→180° (14°), spring damping 15 | Chốt không vượt đọc thành dừng đồng hồ cứng; damping <12 nảy hai lần đọc thành thạch |
| Ánh sáng | Mặt làm tối ≤0.55 + dải hẹp ở cạnh bên đỉnh @90° | Đỉnh lệch khỏi 90° đọc thành lỗi texture; chỉ có vệt sáng mà không làm tối mặt thì đọc thành dán một vạch trắng |
| Lệch nhịp | 12f/thẻ, ≤4 thẻ | Lật cùng lúc đọc thành cả bức tường lật mặt, mất nhịp từng thẻ của "báo thành quả liên tiếp" |
| Nội dung mặt sau | Số lớn (cỡ 150–170px) + một dòng nhãn + tối đa một nhóm thanh đối chiếu | Nhồi cả UI hoàn chỉnh vào mặt sau thì không đọc kịp — sau khi lật chỉ có một nhịp chú ý; số quá 160px thì các số rộng như "−41%" sẽ tràn ra khỏi mép thẻ |
| Kết thúc | Thẻ cuối chốt xong đứng yên thật ≥40f | R1 |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Hai mặt phải là cặp ngữ nghĩa (giao diện → thành quả của nó); lật ra nội dung không liên quan thì lật mặt
  chỉ là đổi ảnh màu mè
- Khi mặt trước dùng ảnh chụp màn hình thật cần để ý chi phí render backface, từ ba thẻ trở lên thì chia Sequence
- Vị trí gợi ý cho âm thanh: mỗi thẻ ở khung hình dừng lật có một tiếng "tách" nhẹ (sound-design §4.5), ba tiếng tách liên tiếp
  làm nhịp điệu nhân đôi

## Mã tham khảo
demos/transition/card-flip-reveal/
(CardFlipReveal.tsx)
