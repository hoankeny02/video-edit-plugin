// picker-carousel-feature-cycle — Picker Carousel: băng chuyền hít theo tên tính năng (bản chốt motion-lab chuyển sang Remotion gốc)
// Bộ chọn dọc kiểu mobile: viên thuốc tiêu điểm đứng yên, nội dung chạy xuyên qua nó, mỗi mục dừng 0.45s kèm outQuint rõ rệt
// giảm tốc hít vào + 4–5 frame đứng yên; theo khoảng cách tới tâm chia lớp điều khiển opacity/cỡ chữ/độ xám, khi lắng xuống viên thuốc làm
// scaleY 1→1.06→1 nhịp thở cực nhẹ, bên ngoài trái cố định huy hiệu AI vuông.
// Toạ độ thiết kế 480×270 (DesignStage phóng đều), giá trị bảng thông số được chuẩn theo hệ toạ độ này.
// Nâng chất cảm: nền giấy thêm một vệt đỉnh sáng mềm + vignette hạt rất nhẹ; ký hiệu unicode tạp được thay bằng cùng một bộ icon đường nét viền 1.5
// (icon hàng tiêu điểm dùng màu nhấn duy nhất); viên thuốc bổ sung highlight trong mép trên + hai lớp bóng mềm; đoạn chạy nhanh cho danh sách vệt kéo tốc độ dọc
// (đoạn giảm tốc hít vào tự về 0); huy hiệu AI đổi sang gradient tối + highlight trong + sao nhỏ. Trục thời gian và giá trị bảng thông số không đổi.
// Vòng brand: 7 tên tính năng giữ chỗ được thay bằng tính năng thật của brand mẫu (thẻ cảnh quay → quay thật → đường máy → khớp nhịp nhạc → âm thanh →
// workbench → render), icon vẽ lại cùng bộ; huy hiệu "AI" bên trái đổi thành logo "brand mẫu" trong icon app nền tối.
import React from 'react';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { FONT, Grain, SpeedBlur, Vignette } from '../../_fixtures/Polish';
import { BrandMark } from '../../_fixtures/Brand';

export const PICKER_CAROUSEL_FEATURE_CYCLE_DURATION = 108; // 3600ms @30fps

const PAPER = '#F3F3F1';
const INK = '#111113';
const MID = '#8A8A8F';
const ROW_H = 34; // chiều cao một hàng
const ITEMS = [
  'Shot recipe cards',
  'Real page captures',
  '2.5D camera moves',
  'Beat-synced cuts',
  'Film-grade SFX',
  'Motion workbench',
  'Remotion render',
];
const ACCENT = '#5b63d3';
// Icon đường nét lưới 16 (tương ứng một-một với ITEMS): thẻ cảnh quay / chụp màn hình lấy khung / máy quay / nhịp / loa / thanh trượt chỉnh tham số / phát render
const ICONS: string[][] = [
  ['M4 2.5h8c.55 0 1 .45 1 1v9c0 .55-.45 1-1 1H4c-.55 0-1-.45-1-1v-9c0-.55.45-1 1-1z', 'M5.75 5.75h4.5', 'M5.75 8h4.5', 'M5.75 10.25h2.5'],
  ['M2.5 5.5v-3h3', 'M10.5 2.5h3v3', 'M13.5 10.5v3h-3', 'M5.5 13.5h-3v-3', 'M5.5 6h5v4h-5z'],
  ['M3.25 5h6c.4 0 .75.35.75.75v4.5c0 .4-.35.75-.75.75h-6c-.4 0-.75-.35-.75-.75v-4.5c0-.4.35-.75.75-.75z', 'M10 7.25 13.5 5.5v5L10 8.75'],
  ['M3 7v2', 'M5.5 4.5v7', 'M8 2.5v11', 'M10.5 5.5v5', 'M13 7v2'],
  ['M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5z', 'M10.5 6a2.8 2.8 0 0 1 0 4', 'M12.25 4.25a5.3 5.3 0 0 1 0 7.5'],
  ['M2.5 4.5h11', 'M2.5 11.5h11', 'M5.5 2.5v4', 'M10.5 9.5v4'],
  ['M3.5 3h9c.55 0 1 .45 1 1v8c0 .55-.45 1-1 1h-9c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1z', 'M6.75 6v4l3.25-2z'],
];
const Icon: React.FC<{ d: string[]; color: string }> = ({ d, color }) => (
  <svg width={13} height={13} viewBox="0 0 16 16" fill="none" style={{ display: 'block' }}>
    {d.map((p, i) => (
      <path key={i} d={p} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </svg>
);
const STEPS = 5; // năm lần hít tiến
const HOLD = 5 / 14; // tỉ lệ đứng yên ở cuối mỗi bước (≈4–5 frame không động)

export const PickerCarouselFeatureCycle: React.FC = () => {
  const t = useT();

  // Trục thời gian chính: t∈[0.05,0.95] chia đều 5 bước; trong bước (1-HOLD) đầu hít bằng outQuint, đoạn cuối đứng yên
  const g = seg(t, 0.05, 0.95) * STEPS;
  const step = Math.min(STEPS - 1, Math.floor(g));
  const local = Math.min(1, g - step);
  const mv = E.outQuint(Math.min(1, local / (1 - HOLD)));
  const pos = step + mv;
  // Tốc độ dọc của danh sách (design px/frame): đoạn chạy nhanh cho một chút vệt dọc, đoạn giảm tốc hít và đoạn đứng yên tự về 0
  const posAt = (tt: number) => {
    const gg = seg(tt, 0.05, 0.95) * STEPS;
    const st = Math.min(STEPS - 1, Math.floor(gg));
    const lo = Math.min(1, gg - st);
    return st + E.outQuint(Math.min(1, lo / (1 - HOLD)));
  };
  const dt = 0.5 / (PICKER_CAROUSEL_FEATURE_CYCLE_DURATION - 1);
  const vy = -(posAt(t + dt) - posAt(t - dt)) * ROW_H;

  // Nhịp thở khi lắng xuống: hít xong vào HOLD, viên thuốc scaleY 1→1.06→1 xung cực nhẹ
  const land = Math.max(0, (local - (1 - HOLD)) / HOLD);
  const breath = land > 0 ? Math.sin(Math.min(1, land / 0.6) * Math.PI) * 0.06 : 0;

  return (
    <DesignStage bg={PAPER} raster="zoom">
      {/* Nền giấy — khớp với container paper() của trang thu thập gốc */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          background: `radial-gradient(ellipse 70% 80% at 46% 30%, #f8f8f6 0%, rgba(248,248,246,0) 70%), linear-gradient(180deg, #f4f4f2 0%, ${PAPER} 55%, #eeeeeb 100%)`,
          fontFamily: FONT.sans,
        }}
      >
        {/* Một vệt sáng đặt đất sau viên thuốc: nâng "hàng tiêu điểm" lên khỏi mặt giấy (chỉ ở một chỗ giữa) */}
        <div
          style={{
            position: 'absolute',
            left: 240 - 190,
            top: 135 - 40,
            width: 380,
            height: 80,
            background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)',
            opacity: seg(t, 0, 0.05),
          }}
        />
        {/* Viewport bộ chọn: 300×(34×5) ở giữa, cả khối mờ vào trong 5% đầu */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 300,
            height: ROW_H * 5,
            transform: 'translate(-50%,-50%)',
            overflow: 'hidden',
            opacity: seg(t, 0, 0.05),
            // Trên dưới mỗi bên 26% mờ dần: dùng mặt nạ alpha (không chồng khối màu giấy nữa), nền là gradient cũng không lộ dải biên
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
            maskImage: 'linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)',
          }}
        >
          {/* Viên thuốc tiêu điểm: vị trí không động, chỉ khi lắng xuống scaleY thở.
              Trang thu thập gốc là content-box, kèm viền 1px phải khai báo tường minh, nếu không chiều cao lệch 2px */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: ROW_H * 2,
              height: ROW_H,
              boxSizing: 'content-box',
              borderRadius: 999,
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfbfa 100%)',
              border: '1px solid #E3E3E6',
              // Highlight trong mép trên + bóng đặc gần đất + bóng nhoè xa đất (ánh sáng chính ở trên)
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,1), 0 0.5px 1px rgba(16,18,24,.06), 0 3px 9px -2px rgba(16,18,24,.09), 0 10px 22px -10px rgba(16,18,24,.12)',
              transform: `scaleY(${1 + breath})`,
            }}
          />
          {/* Cột nội dung: cả cột translateY xuyên qua viên thuốc tiêu điểm; đoạn nhanh có vệt kéo tốc độ dọc */}
          <SpeedBlur vx={0} vy={vy} amount={0.06} max={0.8}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              transform: `translateY(${ROW_H * 2 - pos * ROW_H}px)`,
            }}
          >
            {ITEMS.map((txt, i) => {
              // Chia lớp theo khoảng cách tới tâm: độ trong suốt hai đoạn tuyến tính, cỡ chữ 17→14, màu ba mức xám
              const d = Math.abs(i - pos);
              const k2 = Math.min(2, d);
              const o = k2 <= 1 ? lerp(k2, 1, 0.55) : lerp(k2 - 1, 0.55, 0.18);
              return (
                <div
                  key={i}
                  style={{
                    height: ROW_H,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    fontWeight: 600,
                    fontSize: lerp(Math.min(1, d / 2), 17, 14),
                    lineHeight: 1,
                    letterSpacing: '-0.01em',
                    color: d < 0.5 ? INK : d < 1.5 ? MID : '#B9B9BE',
                    opacity: o,
                  }}
                >
                  {/* Icon chỉ hiện khi sát tiêu điểm (nhìn thấy trong d<0.625), hàng tiêu điểm dùng màu nhấn duy nhất */}
                  <span style={{ opacity: Math.max(0, 1 - d * 1.6), marginTop: 0.5 }}>
                    <Icon d={ICONS[i]} color={ACCENT} />
                  </span>
                  <span>{txt}</span>
                </div>
              );
            })}
          </div>
          </SpeedBlur>
        </div>
        {/* Icon app cố định bên ngoài trái: trong hình vuông bo góc nền tối đặt logo "brand mẫu" (bản trắng đảo), mờ vào hơi trễ ở đầu */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            margin: '-12px 0 0 -186px',
            width: 24,
            height: 24,
            borderRadius: 6,
            background: 'linear-gradient(160deg, #2a2b31 0%, #111113 100%)',
            boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.22), 0 0 0 0.5px rgba(0,0,0,0.5), 0 2px 5px -1px rgba(16,18,24,0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: seg(t, 0.02, 0.09),
          }}
        >
          <BrandMark size={16} tone="dark" />
        </div>
        <Vignette strength={0.12} inner={0.5} color="#2a2c36" />
        <Grain opacity={0.045} scale={0.25} />
      </div>
    </DesignStage>
  );
};
