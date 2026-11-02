---
name: icon-performance-moves
Mô tả: Biểu diễn icon: attention-bounce nảy xin chú ý (icon nảy liên tiếp tăng dần + dẹt khi chạm đất + ống kính bị hút)
Dùng cho: Đoạn cận cảnh icon cỡ nửa màn hình; dẫn vào tính năng mới
Thời lượng: 156f (5.2s)
Năng lượng: tích thế dẫn nhập
Nhãn: interaction
---

## Ý đồ
Lô đầu tiên của loại animation icon vào thư viện: icon là diễn viên mà ống kính áp sát để quay, không phải
tương tác nhỏ ở góc UI. attention-bounce là ngôn ngữ Dock của macOS: icon app của brand mẫu trong Dock
nảy tại chỗ 4 lần, lần sau cao hơn lần trước (0.35→1.2 lần chiều cao icon), mỗi lần chạm đất bị dẹt
(cú nảy cuối rộng 1.2x cao 0.8x) + chấm văng gợn sóng, icon lân cận dần mất nét, đến cú nảy cao nhất ống kính đẩy nhẹ
về phía nó 8% (bị hút), khi yên vị thì bung bảng tính năng "New in" kèm tên brand mẫu: cắt "sự chú ý của người dùng"
vào mạch kể chuyện.

## Cách làm
| Kiểu | Cách làm | Dùng cho |
|----|------|------|
| A attention-bounce | Nảy kiểu vật ném (thời lượng ∝ √độ cao) tăng dần + kéo giãn theo tốc độ lúc trên không + ép dẹt 2f khi chạm đất + chấm văng gợn sóng, icon lân cận rack focus mất nét, cú nhảy đỉnh thì ống kính scale 1.08 đẩy gần, yên vị thì kích hoạt huy hiệu góc + bảng bung bằng spring | Dẫn vào tính năng mới: "nhìn tôi" → ống kính nhìn nó → nó mở bảng |

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Kích thước icon | cao 360–400px (cận cảnh nửa màn hình; icon demo 360) | Icon nhỏ ở góc mà biểu diễn thì không ai thấy: diễn viên phải ở vị trí C |
| Nảy tăng dần | 4 lần nảy 0.35→0.6→0.85→1.2 lần chiều cao icon, trên không 14/18/22/26f (∝ √độ cao) | Nảy cùng độ cao đọc như loading; tăng dần mới là "càng gọi càng to"; thời lượng không theo độ cao đọc như mất trọng lượng |
| Ép khi chạm đất | tiếp xúc 2f, mức dẹt tăng dần 0.1→0.2 (cú cuối rộng 1.2x cao 0.8x), cú cuối ổn định lại bằng cosin tắt dần | Thiếu squash = không có trọng lượng |
| Ống kính đẩy gần | cú cuối 72–90f smooth đẩy 8%; icon lân cận 30–96f mất nét đến 7px, giảm bão hoà 30% | Động tác ống kính diễn ra góc nhìn "bị hút" của người xem |

## Lỗi đã gặp
- Demo được chỉnh trên tư liệu thang xám/giữ chỗ; thông số là điểm xuất phát chỉnh, không phải bản chốt thực chiến,
  lần thực chiến đầu tiên phải kiểm lại bằng tư liệu thật
- Cùng lô, bell-swing-alert (chuông đung đưa) bị loại không ghi chú: icon kiểu treo đung đưa
  biểu diễn có độ hợp đáng ngờ, làm biểu diễn icon mới thì ưu tiên kiểu nảy/bùng nổ
- Bản đầu từng ra khỏi khung (đỉnh cú nảy cuối đội ra ngoài), phải tính pixel độ cao nảy và khoảng trống phía trên khung trước
  (demo: mặt đất 960, icon 360, đỉnh cú nảy cuối 168px, sau khi đẩy gần 8% còn khoảng 119px)
- Âm thanh: mỗi lần chạm đất một tiếng "duk" cao độ tăng dần, bảng bung ra một tiếng "đinh" nhẹ

## Mã tham khảo
demos/effects/icon-performance-moves/
(AttentionBounce.tsx)
