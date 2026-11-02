---
name: bottom-push-stack-wipe
Mô tả: Chuyển chương bằng cách đẩy từ mép dưới lên — cảnh mới cùng màu nền choán cả khung đẩy từ mép dưới lên, đẩy cảnh cũ ra khỏi khung theo kiểu vật lý; đẩy liên tiếp nhiều chương, mỗi chương một màu nền bão hoà, nội dung gắn chặt vào hệ toạ độ của màu nền và đi theo màu nền
Dùng cho: Khung xương chuyển chương của video sản phẩm nhiều chương (mỗi chương một điểm bán một màu nền); đoạn chuyển cần "nhịp lật trang" xuyên suốt cả video
Thời lượng: demo đẩy ba lần liên tiếp 170f (~5.7s); một lần đẩy vào 26f + hold trong chương ~1.2s
Năng lượng: trung bình
---

## Ý đồ
wipe-transitions là một đường biên quét qua, trang cũ và mới đều đứng yên; page-turn là trang cũ
tách đôi như cánh cửa rồi trượt ra. Thẻ này là kiểu vật lý thứ ba: **chương mới đẩy chương cũ ra ngoài** — hai màn hình
tiếp xúc cứng, dịch chuyển cùng tốc độ cùng hướng, như máy bán hàng tự động đẩy chồng hàng. Điểm sống còn là "cả khung đi cùng màu nền":
màu nền + thẻ cửa sổ + thanh trang trí hàn thành một khối nguyên liệu đẩy vào từ mép dưới, người xem đọc ra "đổi sang một thế giới khác"
chứ không phải "đổi một tấm thẻ". Ease-out nặng (vào nhanh, dừng chậm) tạo cảm giác "cạch" khi vào vị trí; bóng đổ ở đường nối mép trên 40px
là bằng chứng của việc hai màn hình va chạm vật lý. Đẩy liên tiếp ba chương với màu nền bão hoà tối đa, bản thân việc chuyển chương trở thành
máy đếm nhịp của cả video — video gốc slack chỉ dùng đúng chiêu này làm khung xương cho cả video.

## Cốt lõi chuyển động
- Mỗi chương là một lớp choán cả khung: `translateY` đẩy từ +1080 về 0, chương cũ cùng lúc bị đẩy ra
  −1080 — hai lớp dịch chuyển phải đồng bộ tuyệt đối và cùng easing, chênh tốc độ một chút là đọc thành "trượt xuyên nhau"
- Easing đẩy vào = ease-out nặng `cubic-bezier(0.12, 0.9, 0.2, 1)` (vào nhanh,
  dừng chậm), hoàn tất trong 26f (~12f đã đạt 95%); y của chương thứ i = (1−tiến độ đẩy vào của chính nó)×H
  − tiến độ đẩy vào của chương kế×H, một biểu thức lo cả vào lẫn ra; cả chồng làm mờ định hướng theo chiều dọc tuỳ theo tốc độ
- Mép trên chương mới có bóng nối chuyển sắc 56px (dùng màu tối ngả sắc của chương mới, 0.42→trong suốt, đè lên
  chương cũ) + viền sáng 2px ở mép trên chương mới, về 0 khi đã dừng — cảm giác tiếp xúc vật lý của việc "đẩy ra" hoàn toàn nhờ nó
- demo kiểu "Swiss poster" (sản phẩm là brand mẫu, mỗi chương một điểm bán): chương 0 mở đầu gần đen, ba chương xanh cobalt #2d4cff / cam đỏ
  #ff4d1f / vàng chanh chua #cdf23a (chữ tối), sắc độ cách nhau cỡ 120°; mỗi chương cột trái có tít nhỏ phía trên +
  tiêu đề hai dòng siêu đậm 116px + chú thích 40px, cột phải là một thẻ UI chữ lớn thiết kế riêng cho cảnh quay
  (hội thoại với agent / timeline khớp nhịp / quy trình giao sản phẩm), bảng màu sáng ở góc trên trái, tối dần xuống góc dưới phải, cùng hướng sáng với bóng thẻ
- Toàn bộ hoạt ảnh trong chương lệch pha so với lúc đẩy vào: tiêu đề chỉ trồi lên từ dưới đường kẻ sau khi đẩy vào bắt đầu 12f (đã đạt 95%),
  các động tác UI nhỏ (đang gõ → tin nhắn bật vào / sóng âm bàn giao với cảnh quay hiện tại / các bước giao sản phẩm lần lượt được tick) đặt trong lúc hold
- Khoảng cách giữa các lần đẩy ~44f (demo bắt đầu đẩy ở 22/66/110f); lớp đã ra khỏi khung được gỡ ngay; đoạn đuôi 28f
  đẩy gần cực chậm 1.5%

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Thời lượng đẩy vào | 26f, ease-out nặng | <20f đọc thành cắt chớp; tuyến tính đều đọc thành cuốn cửa cuốn, mất hết cảm giác "cạch" |
| Hold giữa các chương | ~18f đứng yên + đoạn đuôi đẩy vào, tổng thời gian ở lại trong chương ~44f | Trong chương là vùng nội dung trình diễn, <25f người xem chưa kịp xem đã bị đẩy đi |
| Bóng đổ ở đường nối | Mép trên 56px, chuyển sắc đậm của màu chương 0.42 + viền sáng 2px | Bỏ đi thì hai màn hình như bóng chồng trượt; >80px đọc thành chương mới tự mang viền đen |
| Màu nền | Mỗi chương một màu bão hoà, các chương liền kề cách xa nhau về sắc độ | Chương liền kề cùng tông thì "chuyển chương" đọc thành "chỉnh nhẹ"; chỉ chương xám mới được làm chương 0 |
| Gắn chặt nội dung | Thẻ cửa sổ/thanh trang trí dùng toạ độ tuyệt đối trong chương | Nội dung định vị theo viewport sẽ "trôi" trên hoạt ảnh đẩy vào, lộ tẩy |
| Số lần đẩy liên tiếp | 2–4 chương | 1 lần chưa thành nhịp; >4 lần người xem bắt đầu đếm màu nền, mệt |

## Lỗi đã gặp
- demo được chỉnh trên tư liệu xám/giữ chỗ — thông số chỉ là điểm xuất phát, không phải bản chốt thực chiến,
  lần đầu thực chiến phải kiểm lại bằng tư liệu thật
- Phân vai với wipe-transitions: thẻ đó trang cũ mới đều đứng yên, một đường biên hình học quét để bàn giao
  (trung tính, dùng ở đâu cũng được); thẻ này cả hai trang đều chuyển động, đẩy cứng ra ngoài (có vật tính, tự mang
  nhịp chương) — một đường nối đơn lẻ dùng thẻ kia, khung xương cả video dùng thẻ này
- Chọn kiểu cùng tầng với ba kiểu của shot-transitions: thẻ này năng lượng mức trung, hướng cố định lên trên,
  đường nối cần chênh lệch năng lượng lớn (như vào outro) thì nhường cho trắng loé
- Hướng thống nhất là nguồn gốc của cảm giác khung xương: mọi chương trong cả video đều đẩy từ mép dưới, giữa chừng đổi sang
  đẩy trái/đẩy trên thì máy đếm nhịp tan — muốn đổi hướng thì đừng dùng làm khung xương
- Lúc đang đẩy vào hai chương cùng hiện trên màn hình, đều là lớp choán cả khung — hoạt ảnh trong chương (thẻ vào cảnh v.v.) tránh cửa sổ 26f
  của lúc đẩy vào (ít nhất đợi đến khi đạt 95% mới đặt), nếu không cả hai chương cùng động, ánh nhìn không có điểm neo
- Thực chiến dùng màu nền ở mức bão hoà trong bảng màu thương hiệu; màu nền không đủ bão hoà thì quan hệ phụ thuộc "thẻ cửa sổ gắn trên nền màu"
  không đọc ra được, sẽ thoái hoá thành "mỗi thẻ tự đổi nền"

## Mã tham khảo
demos/transition/bottom-push-stack-wipe/
(BottomPushStackWipe.tsx)
Nguồn video gốc: slack-promo 22–27s
