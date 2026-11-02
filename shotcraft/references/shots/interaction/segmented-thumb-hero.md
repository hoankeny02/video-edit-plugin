---
name: segmented-thumb-hero
Mô tả: Dịch chuyển thumb của điều khiển phân đoạn làm nhân vật chính cận cảnh — segmented control viên thuốc siêu lớn lò xo nổi vào, con trỏ mũi tên viền nét trượt vào từ ngoài khung rồi bấm, thumb trắng 8f ease-out trượt sang đoạn khác, khoảnh khắc vào vị trí icon mới spring bật ra, icon cũ thu lại
Dùng cho: Cảnh quay tuyên bố tính năng "chuyển chế độ/chọn một trong hai" (demo kiểu Prompt→Film, Chat→Agent của brand mẫu); cách quay cận cảnh một vi tương tác UI chống đỡ cả một cảnh
Thời lượng: ~3.5s (demo 110f: nổi vào 18f + con trỏ 24f + bấm + trượt 8f + icon bật ra + hold)
Năng lượng: trung bình (cận cảnh vi tương tác, tinh xảo không ầm ĩ)
---

## Ý đồ
Sản phẩm chuyển sang chế độ mới, cách quay thường là thay cả giao diện. Thẻ này làm ngược: phóng segmented
control lên rộng 1080px quay cận cảnh, **8 frame dịch chuyển của thumb tự nó chính là tự sự** —
"chúng ta đi từ A đến B". Không có bất kỳ bối cảnh trang nào, điều khiển chính là sân khấu. Chuỗi nhân quả đầy đủ:
con trỏ trượt vào (có người đến) → bấm xuống + gợn sóng (đưa ra quyết định) → thumb trượt (thế giới phản hồi)
→ icon mới bật ra (danh tính mới được xác lập). Bốn nhịp thiếu một cũng không được, thiếu con trỏ thì là UI tự động,
thiếu icon bật ra thì chuyển đổi không có phần thưởng.

## Cốt lõi chuyển động
- Kích thước cận cảnh điều khiển 1080×220, từ dưới 200px lò xo nổi vào
  (spring damping 14 / stiffness 120), bóng lớn co nhỏ theo lúc vào vị trí (24→12px)
- Con trỏ là mũi tên viền nét siêu lớn (130px, nền trắng viền mực): 24f Easing.out(cubic)
  từ phải dưới ngoài khung trượt lên đoạn đích; bấm xuống scale 1→0.86→1 (3f xuống 4f về)
- **thumb đúng 8f** Easing.out(cubic) (demo 52→60f) — phục hiện cảm giác bản gốc;
  8f này là nhịp tim của cả cảnh, các nhịp trước sau đều phục vụ nó
- Khoảnh khắc vào vị trí hai động tác cùng frame khởi: icon mới spring(damping 10, stiffness 220)
  vọt quá bật ra; icon cũ 6f Easing.in sụp và width đồng thời về 0 để chữ tự chảy lại
- Gợn sóng khi bấm: vòng mảnh màu nhấn 3px 12f từ điểm bấm (đầu mũi con trỏ) lan ra mờ dần (Easing.out(quad))
  — gợn sóng xác nhận "đã bấm", bấm không gợn sóng đọc thành con trỏ lướt ngang qua

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Kích thước điều khiển | 1080×220, thumb thụt vào 16px | thu xuống <600px rộng thì không còn là cận cảnh, dịch chuyển thumb đọc không ra trọng lượng |
| Thời lượng thumb | 8f Easing.out(cubic) | >14f đọc thành video demo quay chậm; <5f đọc thành dịch chuyển tức thời, mất "trượt" |
| Con trỏ trượt vào | 24f từ ngoài khung, ease-out | linear hoặc <14f đọc thành con trỏ bị ném vào; điểm xuất phát phải ngoài khung |
| Bấm | scale 0.86 + gợn sóng 12f | không bấm mà trượt thumb thẳng, chuỗi nhân quả đứt, đọc thành tự động phát |
| Icon bật ra | spring damping 10/stiffness 220 | damping <8 nảy ba lần giành cảnh của thumb; icon cũ không thu lại thì chữ bị chen ra khỏi điều khiển |
| hold kết thúc | trạng thái mới đứng yên ≥30f | chuyển xong lập tức cắt cảnh thì "chế độ mới" chưa được nhìn rõ |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ —
  tham số chỉ là điểm xuất phát chứ chưa phải bản chốt thực chiến, lần đầu dùng thực phải kiểm chứng lại bằng tư liệu thật
- Phân công với cursor-flyover: thẻ kia là con trỏ trong trang đầy đủ
  bấm đẩy gần (có bối cảnh), thẻ này là điều khiển tách khỏi trang quay cận cảnh không nền — cùng video có thể cùng tồn tại,
  nhưng cùng một lần bấm đừng vừa quay bản trang vừa quay bản cận cảnh
- Icon sụp dùng width về 0 chứ không chỉ scale — chỉ scale sẽ để lại chỗ trống, chữ không chảy lại,
  trong điều khiển xuất hiện "khe ma" (trong demo width và scale điều khiển đồng bộ)
- Điều khiển từ ba đoạn trở lên (3+ đoạn) thận trọng khi dùng: thumb trượt qua nhiều đoạn 8f quá nhanh đọc không ra việc dừng đỗ,
  kéo dài lại phá cảm giác — thẻ này hợp nhất với "chọn một trong hai"
- Vòng gợn sóng phải zIndex đè lên trên thumb, tâm vòng khóa tại điểm bấm — đi theo thumb
  thì thành vệt đuôi của thumb, ngữ nghĩa sai
- Thay tư liệu thực chiến: nhãn đoạn/icon đổi sang tên tính năng thật là được, nhưng "icon đoạn mới có biểu cảm"
  (demo là bảng clapper mặt cười) là một nửa cảm giác phần thưởng, icon khung dây thuần sẽ nhạt đi nhiều

## Mã tham khảo
demos/interaction/segmented-thumb-hero/
(SegmentedThumbHero.tsx)
Nguồn bản gốc: perplexity-promo 2.3–5s
