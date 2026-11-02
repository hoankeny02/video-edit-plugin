---
name: brand-ink-open
Mô tả: Nét mực vẽ tâm ngắm chữ thập → wordmark in nổi từng chữ → phụ đề kiểu máy đánh chữ → đứng yên trọn 1 giây rồi bay lên tan dần
Dùng cho: Mở đầu thương hiệu; mọi intro kiểu "dựng tên tuổi trước rồi mới vào sản phẩm"
Thời lượng: khoảng 2.8s (83f)
Năng lượng: thấp (vị trí khởi đầu, chừa chỗ cho các cảnh sau leo thang)
Nhãn: typography
---

## Ý đồ
Nhịp đầu tiên trao cho khán giả điểm nhớ thương hiệu: trước khi bất kỳ hình ảnh sản phẩm nào xuất hiện, người xem đã nhìn rõ và nhớ được cái tên. Yên tĩnh, chất giấy mực, có một khoảnh khắc đứng yên trọn vẹn.

## Cốt lõi chuyển động
- Tâm ngắm chữ thập SVG vẽ bằng nét (pathLength dashoffset), vẽ dọc trước ngang sau, vẽ xong thì mờ dần
- Wordmark in letterpress từng chữ: scale từ lớn ép xuống 1 + blur→0, dưới chân chữ có vệt glint màu nhấn (video mẫu dùng hổ phách) quét qua
- Phụ đề kicker hiện từng ký tự như máy đánh chữ, con trỏ khối màu nhấn nhấp nháy theo chu kỳ
- Lockup đứng yên trọn 1 giây, sau đó cả khối bay lên + thu nhỏ + mờ dần, trao nhịp cho dashboard

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Vẽ tâm ngắm | Nét dọc 0→9f, nét ngang 8→18f, mờ dần 24→34f | Vẽ xong bắt buộc phải mờ; tâm ngắm còn sót sẽ tranh tiêu điểm với wordmark |
| Wordmark từng chữ | Chữ thứ i delay=10+i·3, 12f; scale 1.6→1 (origin center bottom) + blur 6px→0 | "opacity + dịch chuyển/scale + blur→0" là bộ ba vào cảnh cố định của cả video; thiếu blur sẽ trông cứng |
| Kicker máy đánh chữ | 0.7f/ký tự (bắt đầu 28, xong ~43.4), con trỏ nhấp nháy chu kỳ 2f, ngừng nháy ở 74f | 0.7f/ký tự chỉ hợp với chữ nhỏ trang trí; gõ chữ tương tác trong nội dung chính phải 3f/ký tự (so với type-and-filter, người dùng chê nhanh và đã bắt làm lại) |
| Hold thương hiệu | Khung 46→76, đúng 1 giây | Ngưỡng cứng: người dùng hai vòng liên tiếp nêu đích danh "sau khi xuất hiện kéo dài thêm 1 giây" (R1); ngắn hơn 1s thì chắc chắn bị làm lại |
| Thoát cảnh | 7f bay lên 40px + thu 12% + mờ dần | Thoát nhanh hơn vào — khán giả đã đọc xong, kéo dài chỉ làm xẹp nhịp |

## Âm thanh
Chốt transition-soft vào lúc thương hiệu hạ xuống (video mẫu chốt ở f12), chuyển động máy brand→dashboard chốt whoosh-fast (f78). SFX chốt từng nhịp theo frame, quản lý bằng bảng khai báo (S2); chất âm theo vốn từ điện ảnh, không dùng tiếng tap của UI game (S1).

## Lỗi đã gặp
- Hold phải dành cho khoảnh khắc wordmark hạ xuống, không phải thẻ chữ/thẻ nội dung thường (R1) — từng gán nhầm hold cho thẻ nội dung thường rồi phải hoàn tác ngay; với phản hồi mơ hồ kiểu "dừng lại lâu hơn" thì phải xác nhận đối tượng trước khi ra tay (P3)
- Mở đầu phải khởi động ở năng lượng thấp: đường năng lượng cả video là thấp mở đầu → đẩy dần ở giữa → đỉnh ở outro; màn mở đầu phô diễn quá sẽ đè bẹp đà leo thang phía sau (đối chiếu yêu cầu đường năng lượng của Q8)

## Mã tham khảo
demos/typography/brand-ink-open/BrandInkOpen.tsx (nguyên là đoạn khung 0–83 của template/src/aifl/live/SceneOpen.tsx)
