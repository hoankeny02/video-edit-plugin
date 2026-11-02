// before-after-slider-scrub — thanh kéo so sánh trước sau
// Hai bản FakeDashboard chồng lên nhau: before = mặt nạ xám tương phản thấp ("trước khi xử lý"), after = bản bình thường rõ nét.
// Thanh chia dọc có tay cầm tròn: từ đầu trái 8% vung nhanh tới 70% (overshoot tới 76% rồi bật lại),
// sau đó quét chậm về 40% dừng lại. Thanh đi tới đâu after lộ ra tới đó (clip-path inset theo x của thanh).
// Đối chiếu tốc độ vung nhanh rồi quét chậm là then chốt của nhịp. Sau f=110 hoàn toàn tĩnh (40f).
//
// Nâng chất cảm: before từ bản tự đen "thang xám + mặt nạ xám" đổi thành trạng thái chưa xử lý đáng tin (hơi mất nét + giảm bão hoà + sương tương phản thấp);
// nhãn góc đổi thành viên thuốc Before / After thật sự, mỗi cái mọc trong lớp của nó, bị đường chia cắt cùng; thanh chia đổi thành vạch trắng 2px +
// viền đường tóc + bóng mềm hai bên, tay cầm là nút tròn trắng có highlight trong + mũi tên đôi vector; trước khi vung nhanh có 4f chuẩn bị kéo ngược, khi vung ra tay cầm
// kéo giãn ngang theo tốc độ + motion blur định hướng, lắng xuống thì về 0.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { G, FakeDashboard } from '../../_fixtures/Fixtures';
import { EASE, FONT, Grain, SpeedBlur, mix, ramp, softShadow, tracking, velocity } from '../../_fixtures/Polish';

export const BEFORE_AFTER_SLIDER_SCRUB_DURATION = 150; // 110f hành động + 40f tĩnh thật

// Trục thời gian (vị trí thanh biểu thị theo phần trăm chiều rộng khung)
const PRE = 10; // chuẩn bị: 10→14 kéo ngược sang trái 1.5% trước ("tích lực" trước khi vung)
const T0 = 14; // điểm bắt đầu vung nhanh
const FLING = 26; // vung nhanh: 14→26 (12f xung tới 76%)
const BOUNCE = 38; // bật lại: 26→38 rơi về 70%
const HOLD = 56; // dừng để nhìn rõ
const SCRUB = 104; // quét chậm: 56→104 (48f về 40%) — tốc độ khoảng 1/5 vung nhanh

const posAt = (f: number): number => {
  if (f < T0) return mix(8, 6.5, ramp(f, PRE, T0 - PRE, EASE.smooth));
  if (f < FLING) return mix(6.5, 76, ramp(f, T0, FLING - T0, EASE.out));
  if (f < BOUNCE) return mix(76, 70, ramp(f, FLING, BOUNCE - FLING, EASE.smooth));
  if (f < HOLD) return 70;
  return mix(70, 40, ramp(f, HOLD, SCRUB - HOLD, EASE.smooth));
};

const W = 1920;
const H = 1080;

// Viên thuốc nhãn góc: đặt ở khoảng trống giữa thanh trên (không đè tiêu đề thẻ/thanh bên); before nền trắng chữ tối, after nền tối chữ trắng + chấm màu nhấn
const Tag: React.FC<{ label: string; x: number; accent?: boolean; muted?: boolean }> = ({ label, x, accent, muted }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: 15,
      height: 42,
      padding: '0 18px 0 15px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      borderRadius: 21,
      background: accent ? G.ink1 : 'rgba(255,255,255,0.88)',
      border: accent ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${G.hairlineStrong}`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,${accent ? 0.12 : 0.9}), ${softShadow(accent ? 10 : 4)}`,
      fontFamily: FONT.sans,
      fontSize: 20,
      fontWeight: 600,
      letterSpacing: tracking(20, false),
      color: accent ? '#ffffff' : muted ? G.ink2 : G.ink1,
      whiteSpace: 'nowrap',
    }}
  >
    <span
      style={{
        width: 9,
        height: 9,
        borderRadius: 5,
        background: accent ? '#8f96f0' : G.ink3,
        boxShadow: accent ? '0 0 0 3px rgba(143,150,240,0.22)' : 'none',
      }}
    />
    {label}
  </div>
);

export const BeforeAfterSliderScrub: React.FC = () => {
  const frame = useCurrentFrame();
  const p = posAt(frame); // vị trí thanh %
  const x = (p / 100) * W;

  // Tốc độ (px/frame): điều khiển giãn tay cầm và motion blur, lúc tĩnh bằng 0
  const vx = velocity((f) => (posAt(f) / 100) * W, frame);
  const speed = Math.abs(vx);
  const squish = 1 + Math.min(speed / 110, 1) * 0.18; // đỉnh 1.18
  const press = 1 - 0.06 * Math.sin(Math.PI * ramp(frame, PRE, FLING - PRE, EASE.linear)); // lúc vung tay cầm bị "kẹp" co nhẹ

  return (
    <AbsoluteFill style={{ background: G.bg, overflow: 'hidden' }}>
      {/* before: "trước khi xử lý" đáng tin — hơi mất nét + giảm bão hoà + tương phản thấp, rồi phủ thêm một lớp sương xám ấm */}
      <div style={{ position: 'absolute', inset: 0, filter: 'blur(1.6px) saturate(0.18) contrast(0.72) brightness(1.04)' }}>
        <FakeDashboard variant="A" />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(214,212,206,0.30), rgba(196,194,188,0.38))' }} />
      <Tag label="Before" x={1372} muted />

      {/* after: bản bình thường rõ nét, lộ ra ở bên trái thanh; nhãn After mọc trong lớp này, bị đường chia cắt cùng */}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${W - x}px 0 0)` }}>
        <FakeDashboard variant="A" />
        {/* x dời sang phải theo breadcrumb (brand mẫu › Overview) dài ra sau khi FakeDashboard được brand hoá, hai bên (chuyển khoảng thời gian / thanh chia lúc dừng khung) chừa ~20px */}
        <Tag label="After" x={646} accent />
      </div>

      {/* Mép lộ: bóng tiếp xúc cực nhạt 24px ở phía after, để hai lớp có quan hệ trước sau (cắt vào trong after) */}
      <div
        style={{
          position: 'absolute',
          left: x - 24,
          top: 0,
          width: 24,
          height: H,
          background: 'linear-gradient(90deg, rgba(16,18,26,0), rgba(16,18,26,0.07))',
        }}
      />

      {/* Thanh chia + tay cầm tròn: lúc vung nhanh tay cầm giãn ngang theo tốc độ, thanh và tay cầm cùng làm motion blur định hướng */}
      <SpeedBlur vx={vx} amount={0.12} max={14}>
        {/* Thanh chia: vạch trắng 2px + viền đường tóc + bóng mềm hai bên */}
        <div
          style={{
            position: 'absolute',
            left: x - 1,
            top: 0,
            width: 2,
            height: H,
            background: '#ffffff',
            boxShadow: '0 0 0 1px rgba(16,18,26,0.10), 0 0 22px rgba(16,18,26,0.22)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: x - 38,
            top: H / 2 - 38,
            width: 76,
            height: 76,
            borderRadius: 38,
            background: 'linear-gradient(180deg, #ffffff, #f4f4f2)',
            border: `1px solid ${G.hairlineStrong}`,
            boxShadow: `inset 0 1px 0 #ffffff, ${softShadow(14 + Math.min(speed / 8, 18))}`,
            transform: `scale(${press * squish}, ${press})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          <svg width={36} height={20} viewBox="0 0 36 20" style={{ display: 'block' }}>
            <path d="M11 3 L4 10 L11 17" fill="none" stroke={G.ink2} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M25 3 L32 10 L25 17" fill="none" stroke={G.ink2} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </SpeedBlur>

      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
