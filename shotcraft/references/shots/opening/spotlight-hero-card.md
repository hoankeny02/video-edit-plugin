---
name: spotlight-hero-card
Mô tả: Trong nhà hát tắt đèn, một chùm đèn sân khấu dây tóc (kèm cột sáng thể tích) quét qua trang khóa vào một thẻ, đẩy gần chéo bên rồi thẻ bật lên lơ lửng, chùm sáng sắc champagne chạy hai vòng quanh đường viền, cùng chú thích 3D dán lại vị trí cũ
Dùng cho: Mở đầu sản phẩm kiểu "nhân vật chính duy nhất"; dựng một đối tượng cốt lõi (thẻ/mục/module) thành nhân vật chính của cả video
Thời lượng: 172f (khoảng 5.7s; khóa f34 → chạm đất f142 → hold đứng yên thật 30f)
Năng lượng: trung bình (cảnh có chất cảm cao nhất, nhịp chậm mà vững)
Nhãn: effects, camera
---

## Ý đồ
Mở đầu chỉ nói một việc: tấm thẻ này chính là đơn vị nguyên tử của sản phẩm. Đèn sân khấu dẫn hướng thị giác thay khán giả, bật lên lơ lửng cho nó thể tích và trọng lượng, chùm sáng viền là ẩn dụ "quét/kiểm tra", cuối cùng dán lại vị trí cũ nghĩa là nó thuộc về trang này.

## Cốt lõi chuyển động
- **Tắt đèn**: ảnh chụp trang thật (Q1) cả trang multiply ép xuống ~6–14% độ sáng (đen ấm rgba(14,12,10), giữ sắc độ), chỉ trong vùng sáng mới là màu gốc của trang;
  bật đèn là "đẩy cần gạt": f1–6 sáng → chớp ngược về 62% → ổn định
- **Vùng sáng**: nhiều stop suy giảm gần Gauss (tâm trong suốt → mép tối hoàn toàn, không phải một vòng viền cứng) + soft-light trắng ấm dây tóc cường độ thấp;
  đi 3 trạm trung gian (giữa các trạm dừng 2–3f, smooth in-out) rồi khóa vào tâm thẻ, vùng sáng thu lại + 6% xung ngay khoảnh khắc khóa, ngoài vùng sáng ép tối thêm một mức;
  sau khi khóa (f38–58, theo đẩy gần) vùng sáng tròn trong không gian màn hình cross-fade thành **ánh sáng hình thẻ trong không gian trang**: dưới cùng một camera một lớp nền tối cả trang
  (translateZ 1px, đen ấm 0.94) đục tại vị trí thẻ một lỗ mềm hình thẻ (lỗ chặt σ22 + một vòng tràn sáng rộng 15% σ60), thẻ ở trục z cao hơn
  lớp nền tối này, nên sáng từ mép đến mép, giữ nguyên độ tương phản chữ gốc, suy giảm chỉ xảy ra ngoài thẻ; ánh ấm soft-light đồng thời rút (trên thẻ không chồng ánh tràn);
  mép thẻ có một vòng viền sáng sợi tóc trắng ấm + tràn ngoài cực nhạt để đường viền đọc rõ trên trang tối; trong hold nền tối "thở" cực chậm ±1.2%
- **Cột sáng thể tích**: nguồn sáng ở xa phía trên lệch phải khung hình, cột sáng hình thang rọi xuống vùng sáng (lớp ngoài blur 28px, lớp trong clip-path, mép mềm),
  trong cột có một lớp bụi xác định; sau khi đẩy gần cột sáng nhạt đi 45%
- Camera từ chính diện cả trang đẩy gần đến cận cảnh chéo bên (vị trí máy bên trái chủ đạo), tiêu điểm dịch trái để thẻ rơi lệch phải khung, bên trái chừa cho chú thích; sau khi đẩy gần khóa chết hoàn toàn
- Thẻ rise (có vọt quá) → lơ lửng sin bob → reseat (hạ xuống ép nhẹ + một vòng ánh hạ cánh sắc champagne); bóng lơ lửng đổ xuống trái dưới (ánh sáng đến từ phải trên)
- Chùm sáng viền SVG rounded-rect chạy hai vòng: vòng đầu nhanh và sáng, vòng hai chậm và yếu (vàng champagne + lõi trắng)
- Sau khi thẻ cất cánh, tại vị trí gốc trải miếng vá màu nền trang + viền champagne, khoảnh khắc hạ xuống thì sáng lên rồi biến mất
- Chú thích lơ lửng 3D (thủ pháp hover-3d-annotation, C3): bên trái thẻ hai dòng khẩu hiệu quảng bá của brand mẫu chữ đen đậm trắng «Your product, / in motion.» (34px trong không gian trang,
  sau đẩy gần ≈100px), phía sau từ khóa 12f mọc ra thanh highlight champagne (chữ lật thành màu mực), dưới chú thích lót nền tối ép chữ của thẻ kế bên;
  lớp chú thích dùng cùng một bộ toán camera với trang (camAt) vẽ riêng phía trên lớp đèn — nó là chữ tự phát sáng, không bị tắt đèn ép tối.
  Khi reseat chú thích đồng thời hạ về mặt phẳng trang (translateZ 92→4), không thoát cảnh sớm, kết thúc là một poster hoàn chỉnh

## Bảng thông số
| Thông số | Giá trị điển hình | Cảm giác khi chỉnh |
|------|--------|----------|
| Chọn thẻ | cards[3], tâm x đúng bằng 960 (tâm trang) | thẻ nhân vật chính phải chọn theo "bố cục sau đẩy gần", không phải chọn tùy ý một tấm |
| Camera | tĩnh cả trang zoom 0.8 (0–40f) → 18f đẩy gần zoom 2.6; rotY 34° chủ đạo + rotX chỉ 8°, persp 1200; tiêu điểm lấy tâm thẻ dịch trái 105px, dịch lên 10px; sau đẩy gần khóa chết đến cuối | Vị trí máy ngang bên cho cảm giác đọc tốt hơn chụp từ trên ("quay từ bên trái chứ không phải từ dưới lên", Q6); kết thúc cấm kiểu trôi đuôi zoom 2.6→2.58, hơi thở giao cho ánh sáng chứ không phải camera (R1) |
| Tắt đèn | ngoài vùng sáng multiply 0.90→0.94 (≈6–10% độ sáng) | <0.8 đọc thành "trang bị làm tối" chứ không phải nhà hát; >0.96 thẻ kế bên biến mất hoàn toàn, mất bối cảnh "ở trong trang" |
| Đèn sân khấu | 3 trạm trung gian (4→28f), bán kính vùng sáng 400→300, khóa +6% xung; soft-light trắng ấm 0.24; sau khóa đổi thành ánh sáng hình thẻ | Vùng sáng tròn chụp thẻ sẽ tối hai đầu, chói ở giữa ("đèn pin rọi trang") — thẻ nhân vật chính phải dùng lỗ mềm hình thẻ chiếu sáng từ mép đến mép; trạm trung gian khiến "rọi ngẫu nhiên" đáng tin |
| Cột sáng thể tích | nguồn sáng (pool.x+420, −720), bề rộng cột 0.6×vùng sáng; screen 0.34→0.06 gradient dọc | nguồn sáng quá gần đọc thành đèn pin; cột quá rộng sẽ nhòe thành một khối với vùng sáng |
| Cung hành động | rise 10f (bezier(0.2,1.25,0.3,1) vọt quá) → lơ lửng 58f (sin bob biên độ 4px chu kỳ 40f, z=110px·lift) → reseat 18f, press khi hạ xuống 0.997 | khóa→hạ xuống ≈108f≈3.6s — cảnh chất cảm phải "chậm xuống 3 giây" (R3), bản đầu hầu như luôn nhanh |
| Chùm sáng viền | lap1 68→82f (strokeWidth 5+2.5 hai lớp), lap2 88→108f (3.5+1.75, opacity chung 0.62); strokeDasharray "0.16 1" chạy dashoffset | hai vòng nhanh chậm khác nhau mới đọc thành "quét liên tục", một vòng là chớp mắt; chùm sáng chỉ dành cho nhân vật chính một lần (Q4) |
| Bóng hai lớp | lệch trái dưới `-10·lift, 10·lift …, -36·lift 48·lift 90·lift` lớn theo độ cao | bóng không lớn theo độ cao thì lơ lửng không đứng được; hướng phải khớp với nguồn sáng |

## Âm thanh
Bật đèn đẩy cần gạt chốt một tiếng light-clunk trầm (f2), bật lên chốt whoosh-big (demo này f56; video mẫu chốt ở f127), chùm sáng quét chốt sparkle (f68), reseat chốt transition-snap (f142) — bật lên/hiệu ứng sáng/hạ xuống mỗi cái có âm riêng (S2, S4).

## Lỗi đã gặp
- Mở đầu nhiều thẻ nhảy múa không gánh nổi ấn tượng đầu tiên (Q5) — mở đầu từng bị lật đổ nhiều lần mới hội tụ về một thẻ; hãy phác thẳng từ nhân vật chính duy nhất + cung hành động đầy đủ
- Dưới cận cảnh đẩy gần chữ trên thẻ bị mờ, gốc rễ là độ phân giải rasterize texture chứ không phải DoF — kỹ thuật đi kèm xem triển khai ở chuẩn thẩm mỹ Q2
- Nháy glint từng thẻ bị bác hai lần ("không cần mỗi thẻ đều nháy một cái", Q4), hiệu ứng sáng nghiêm ngặt chỉ dành cho nhân vật chính
- Nền tối của ánh sáng hình thẻ phải ở trong không gian trang (trong PageCam, translateZ nằm giữa trang và thẻ), mask trong không gian màn hình không theo kịp phối cảnh và việc thẻ nâng lên; translateZ của thẻ ít nhất +2px, sau reseat mới không nhấp nháy đồng phẳng với nền tối
- Mép phải của nền tối lót dưới chú thích phải dừng trước mép trái của thẻ, nếu không sẽ ép ra một cái nêm tối ở bên trái mặt thẻ
- Chú thích nếu vẽ trong PageCam, dưới lớp đèn, sẽ bị multiply của tắt đèn ép tối cùng thành chữ xám — lớp chú thích phải riêng biệt, dùng cùng một camera, vẽ phía trên lớp đèn

## Mã tham khảo
demos/opening/spotlight-hero-card/SpotlightHeroCard.tsx (bắt nguồn từ đoạn 82–220 của template/src/aifl/live/SceneOpen.tsx, vòng hai đổi thành bản nhà hát nền tối)
