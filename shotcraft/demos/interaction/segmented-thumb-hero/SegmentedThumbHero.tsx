// segmented-thumb-hero — dịch chuyển thumb của segmented control làm nhân vật chính để quay cận cảnh
// Nguồn: perplexity-promo 2.3–5s. Segmented control hình viên thuốc (Ask/Computer) nổi vào có bóng,
// con trỏ mũi tên viền siêu lớn trượt từ ngoài khung vào nhấp, thumb trắng trái→phải ~8f ease-out trượt,
// khoảnh khắc vào vị trí icon nhỏ của lựa chọn mới bật ra phía trước, icon cũ thu lại.
// Nâng chất cảm: nền giấy ánh sáng mềm + vignette hạt; đường ray làm thành rãnh lõm (bóng trong + đường tóc), thumb là chi tiết lồi nhận sáng
// (highlight mép trên + hai lớp bóng gần đặc xa nhoè); trong 8f thumb kéo giãn kiểu dây thun mép trước đi trước, mép sau theo sau + vệt kéo tốc độ,
// vào vị trí rồi vọt 1.5% bật lại; màu nhãn đoạn chuyển liên tục theo vị trí thumb; icon mới mang mặt cười màu nhấn;
// điểm xuất phát con trỏ dời ra thật sự ngoài khung, hai lớp bóng; ripple đổi sang vòng mảnh màu nhấn. Trục thời gian không đổi.
// Vòng brand: hai đoạn từ Ask / Computer của Perplexity đổi thành Prompt → Film của brand mẫu
// ("một câu ra một video"), icon đổi thành bong bóng hội thoại / clapperboard có mặt cười, hình học và trục thời gian không động.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing, spring, useVideoConfig } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, FONT, SpeedBlur, mix, velocity } from '../../_fixtures/Polish';

export const SEGMENTED_THUMB_HERO_DURATION = 110; // nổi vào 18f + con trỏ 24f + nhấp + trượt 8f + bật ra + hold 50f

const INK = G.ink1;
const DIM = '#8e9097';

// Con trỏ mũi tên viền siêu lớn (lõi trắng viền mực, hai lớp bóng: gần đất đặc, xa đất nhoè)
const ArrowCursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg
    width={130}
    height={150}
    viewBox="0 0 26 30"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${1 - press * 0.14})`,
      transformOrigin: '15% 10%',
      filter: `drop-shadow(0 ${2 - press}px ${3 - press}px rgba(16,18,24,0.22)) drop-shadow(0 ${12 - press * 6}px ${18 - press * 6}px rgba(16,18,24,0.20))`,
    }}
  >
    <path
      d="M4 2 L4 24 L9.5 18.5 L13 27 L16.8 25.4 L13.3 17 L21 17 Z"
      fill="#fff"
      stroke={INK}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
);

// Icon danh tính mới: clapperboard có biểu cảm (biểu cảm dùng màu nhấn duy nhất, là một nửa "cảm giác phần thưởng")
const SmileClapper: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={6} y={15.5} width={28} height={19} rx={3.5} fill="none" stroke={INK} strokeWidth={2.8} />
    <g transform="rotate(-14 6 13)">
      <rect x={6} y={6.5} width={28} height={6.5} rx={1.5} fill="none" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M14 6.5 L17.5 13 M22.5 6.5 L26 13" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
    </g>
    <circle cx={15.5} cy={22} r={1.9} fill={G.accent} />
    <circle cx={24.5} cy={22} r={1.9} fill={G.accent} />
    <path d="M14.8 26.2 Q20 30.4 25.2 26.2" stroke={G.accent} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </svg>
);

// Icon danh tính cũ: bong bóng hội thoại (một câu prompt), bên trong hai dòng "chữ"
const PromptIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M9 8.5 H31 a3.5 3.5 0 0 1 3.5 3.5 V24 a3.5 3.5 0 0 1 -3.5 3.5 H19 L12 33 V27.5 H9 a3.5 3.5 0 0 1 -3.5 -3.5 V12 a3.5 3.5 0 0 1 3.5 -3.5 Z"
      fill="none" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
    <path d="M12 15 H28 M12 21 H22" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);

// Nội suy màu (#rrggbb)
const lerpHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

export const SegmentedThumbHero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- Trục thời gian ----
  const FLOAT_IN = 0; // control nổi vào 0–18
  const CURSOR_IN = 20; // con trỏ trượt vào 20–44
  const CLICK = 48; // nhấn xuống
  const SLIDE = 52; // thumb bắt đầu trượt 52–60 (~8f)
  const SLIDE_END = 60;

  // Control nổi vào: từ dưới 200px nổi vào bằng spring có bóng
  const floatT = spring({ frame: frame - FLOAT_IN, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const ctrlY = interpolate(floatT, [0, 1], [200, 0]);

  // Hình học control (kích thước cận cảnh)
  const CW = 1080; // chiều rộng control
  const CH = 220;
  const PAD = 16;
  const SEGW = (CW - PAD * 2) / 2;
  const TH = CH - PAD * 2; // chiều cao thumb

  // Con trỏ trượt vào: ease-out từ ngoài khung phía dưới phải (cả con trỏ nằm ngoài khung hình) bay lên đoạn Film
  const curT = interpolate(frame, [CURSOR_IN, CURSOR_IN + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const curX = interpolate(curT, [0, 1], [2020, 1210]);
  const curY = interpolate(curT, [0, 1], [1200, 590]);
  // Điểm nhấp = đầu mũi con trỏ (trong svg (4,2)×5 → +20,+10), quy đổi sang toạ độ hộp padding của control (góc trên trái control (420,430), viền 1px)
  const TIP = { x: 1210 + 20 - 420 - 1, y: 590 + 10 - 430 - 1 };
  // Động tác nhấn xuống
  const press = interpolate(frame, [CLICK, CLICK + 3, CLICK + 7], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Dịch chuyển thumb: ~8f ease-out (đường cong chính), mép trước nhanh hơn chút, mép sau chậm hơn chút → khi trượt bị kéo dài ~10%, vào vị trí thì thu lại;
  // vào vị trí rồi vọt 1.5% bật lại (hội tụ trong 6f), cho "lắng xuống" một cảm giác vật lý
  const slide = (f: number, ease: (x: number) => number) =>
    interpolate(f, [SLIDE, SLIDE_END], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const thumbT = slide(frame, Easing.out(Easing.cubic));
  const settle = (f: number) =>
    f < SLIDE_END ? 0 : 0.015 * Math.sin(Math.min(1, (f - SLIDE_END) / 6) * Math.PI) * (1 - Math.min(1, (f - SLIDE_END) / 6));
  const leadAt = (f: number) => slide(f, Easing.out(Easing.poly(4))) + settle(f);
  const trailAt = (f: number) => slide(f, Easing.out(Easing.quad)) + settle(f);
  const thumbL = PAD + trailAt(frame) * SEGW; // mép sau (trái)
  const thumbR = PAD + SEGW + leadAt(frame) * SEGW; // mép trước (phải)
  const thumbV = velocity((f) => PAD + slide(f, Easing.out(Easing.cubic)) * SEGW, frame);

  // Khoảnh khắc vào vị trí: icon Film bật ra (overshoot), icon Prompt thu lại
  const iconIn = spring({ frame: frame - SLIDE_END, fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
  const filmScale = frame >= SLIDE_END ? iconIn : 0;
  const askScale = interpolate(frame, [SLIDE, SLIDE + 6], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  // Ripple khi nhấp
  const rippleT = interpolate(frame, [CLICK, CLICK + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const labelStyle = (activeAmt: number): React.CSSProperties => ({
    fontFamily: FONT.sans,
    fontWeight: 650,
    fontSize: 72,
    letterSpacing: '-0.025em',
    color: lerpHex(DIM, INK, activeAmt),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    width: SEGW,
    height: TH,
    position: 'relative',
    zIndex: 2,
  });

  // Độ kích hoạt của nhãn đổi liên tục theo vị trí thumb (không còn nhảy màu cứng ở 0.5)
  const compAmt = Math.min(1, Math.max(0, (thumbT - 0.2) / 0.6));

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.3 }} accent={G.accent} />
      {/* Vũng sáng tiếp xúc dưới control: nổi vào lắng xuống thì "đặt" control lên mặt bàn */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 700,
          top: 540 + 40,
          width: 1400,
          height: 260,
          background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 70%)',
          opacity: floatT,
        }}
      />
      {/* Segmented control: đường ray lõm */}
      <div
        style={{
          width: CW,
          height: CH,
          borderRadius: CH / 2,
          background: 'linear-gradient(180deg, #e2e2df 0%, #e9e9e6 100%)',
          border: '1px solid rgba(20,22,28,0.09)',
          boxShadow: [
            'inset 0 2px 5px rgba(16,18,24,0.08)',
            'inset 0 -1px 0 rgba(255,255,255,0.7)',
            '0 1px 0 rgba(255,255,255,0.9)',
            `0 ${mix(30, 14, floatT).toFixed(1)}px ${mix(80, 44, floatT).toFixed(1)}px -18px rgba(16,18,24,${mix(0.32, 0.2, floatT).toFixed(3)})`,
          ].join(', '),
          transform: `translateY(${ctrlY}px)`,
          opacity: Math.min(1, floatT * 1.5),
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          padding: PAD,
          boxSizing: 'border-box',
        }}
      >
        {/* Thumb trắng: chi tiết lồi nhận sáng, khi trượt mép trước sau lệch nhau tạo kéo giãn + vệt kéo tốc độ */}
        <SpeedBlur vx={thumbV} amount={0.06} max={6} style={{ zIndex: 1 }}>
          <div
            style={{
              position: 'absolute',
              left: thumbL,
              top: PAD,
              width: thumbR - thumbL,
              height: TH,
              borderRadius: TH / 2,
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfbfa 100%)',
              boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,1), 0 0 0 1px rgba(20,22,28,0.06), 0 2px 4px rgba(16,18,24,0.08), 0 12px 28px -8px rgba(16,18,24,0.20)',
            }}
          />
        </SpeedBlur>
        {/* Ripple khi nhấp (tâm khoá vào điểm nhấp, đè lên trên thumb) */}
        {rippleT > 0 && rippleT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: TIP.x - 130 * rippleT,
              top: TIP.y - 130 * rippleT,
              width: 260 * rippleT,
              height: 260 * rippleT,
              borderRadius: '50%',
              boxSizing: 'border-box',
              border: `3px solid ${G.accent}`,
              background: 'radial-gradient(circle, rgba(91,99,211,0) 50%, rgba(91,99,211,0.12) 100%)',
              opacity: (1 - rippleT) * 0.9,
              zIndex: 3,
            }}
          />
        )}
        {/* Đoạn Prompt */}
        <div style={labelStyle(1 - compAmt)}>
          <span
            style={{
              display: 'inline-flex',
              transform: `scale(${askScale})`,
              width: askScale < 0.05 ? 0 : 78,
              overflow: 'visible',
            }}
          >
            <PromptIcon size={78} />
          </span>
          Prompt
        </div>
        {/* Đoạn Film */}
        <div style={labelStyle(compAmt)}>
          <span
            style={{
              display: 'inline-flex',
              transform: `scale(${filmScale})`,
              width: filmScale < 0.05 ? 0 : 78,
              overflow: 'visible',
            }}
          >
            <SmileClapper size={78} />
          </span>
          Film
        </div>
      </div>
      <ArrowCursor x={curX} y={curY} press={press} />
    </AbsoluteFill>
  );
};
