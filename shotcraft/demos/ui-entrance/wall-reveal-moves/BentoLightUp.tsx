import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { Card } from '../../_fixtures/Fixtures';
import { BRAND, PITCH, BrandMark } from '../../_fixtures/Brand';
import { Backdrop, FONT, Grain } from '../../_fixtures/Polish';

// bento-light-up: trong cảnh tối, tường bento 3×2 bị nén tối chờ sẵn, rồi theo nhịp sáng lên từng ô —
// viền ánh sáng chạy vẽ một vòng trước (hổ phách), nội dung trong ô sáng lên rồi nổi lên bật ra; sáu ô sáng hết thì cả tường đẩy nhẹ rồi dừng.
// Nhịp: 0–20 dựng cảnh (hold) → mỗi ô cách nhau 12f kích hoạt lần lượt (vẽ viền 8f + nội dung bật ra 8f)
//       → ~96f sáng hết → 96–121 scale 1→1.04 đẩy chậm → 121–150 đứng yên kết thúc.
// Bản chỉnh chất cảm:
// - bento thật: hai hàng rộng/hẹp bù nhau (600/420/420 ↔ 420/420/600), không còn là sáu ô bằng nhau;
// - mặt thẻ dùng Card tối cấp ấn phẩm (tone=dark), trong cảnh brand tối không còn "thẻ trắng chói mắt", sáng lên đọc như bật điện chứ không phải đổi màu;
// - viền ánh sáng đổi thành "sao chổi": đoạn viền có đầu sáng + đuôi mờ dần chạy một vòng rồi thu thành viền mảnh luôn sáng, quầng sáng chỉ nằm trên viền (không tràn ra thành khung vuông);
// - tiêu đề đổi thành eyebrow + tiêu đề chính theo bậc chữ; nền ánh sáng dịu trong cảnh tối (dư quang ấm) + vignette + hạt nhiễu.
// Brand: eyebrow = biểu tượng brand mẫu + chữ thường (hổ phách), tiêu đề chính = khẩu hiệu PITCH "Every shot, tuned in one place."
export const BENTO_LIGHT_UP_DURATION = 150;

const AMBER = '#e8b45e';
const FIRST = 20; // frame kích hoạt ô đầu tiên
const GAP = 12; // nhịp giữa các ô
const CELL_H = 330;
const GUT = 44;
const U = 480; // đơn vị chuẩn ô rộng/hẹp: rộng 1.25U=600, hẹp 0.875U=420, mỗi hàng 1440 + 2 rãnh (chênh rộng/hẹp mà lớn hơn nữa thì bậc chữ trong thẻ sẽ lệch rõ)
const ROW_W = U * 3 + GUT * 2;
const LEFT = (1920 - ROW_W) / 2;
const TOP = (1080 - (CELL_H * 2 + GUT)) / 2 + 44;
const WIDTHS = [
  [1.25, 0.875, 0.875],
  [0.875, 0.875, 1.25],
];
const CELLS = WIDTHS.flatMap((row, r) => {
  let x = LEFT;
  return row.map((k) => {
    const w = k * U;
    const c = { x, y: TOP + r * (CELL_H + GUT), w };
    x += w + GUT;
    return c;
  });
});

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Cell: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const start = FIRST + i * GAP;
  const { x, y, w } = CELLS[i];

  // ① Viền ánh sáng chạy: đoạn sao chổi (dài 22% chu vi) chạy một vòng theo pathLength=100, 8f; sau đó cả vòng viền mảnh luôn sáng
  const draw = interpolate(frame, [start, start + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // Sau khi vẽ xong ánh sáng ủ nguội: viền hổ phách sáng → giảm thành viền mảnh luôn sáng
  const strokeFade = interpolate(frame, [start + 12, start + 26], [1, 0.4], { ...clamp, easing: Easing.out(Easing.quad) });
  const ring = interpolate(frame, [start + 2, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });

  // ② Nội dung sáng lên + nổi lên bật ra: tiếp sức khi viền chạy qua nửa, bật ra 8f (back-out hơi vượt một chút)
  const lit = interpolate(frame, [start + 6, start + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rise = interpolate(frame, [start + 6, start + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 1.4, 0.5, 1) });
  const opacity = 0.18 + 0.82 * lit;
  const ty = 20 * (1 - rise);
  // seed băm sin tạo chênh lệch nhỏ cho từng ô (cường độ quầng sáng lúc sáng lên hơi ngẫu nhiên)
  const jitter = Math.abs((Math.sin(i * 127.3) * 43758.5453) % 1);
  const pulse = lit * (1 - lit) * 4; // xung quầng sáng, sáng nhất ở giữa quá trình sáng lên
  const head = 100 * draw; // vị trí đầu sao chổi (phần trăm chu vi)
  const TAIL = 22;

  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: CELL_H }}>
      {/* thẻ trạng thái tối + nội dung sau khi sáng (cùng một thẻ, sáng lên và nổi ra nhờ opacity/translateY) */}
      <div style={{ opacity, transform: `translateY(${ty.toFixed(2)}px)`, borderRadius: 14 }}>
        <Card w={w} h={CELL_H} seed={i + 1} tone="dark" />
        {/* lớp ánh sáng ấm trong thẻ lúc vừa sáng (cắt trong góc bo, xung xong về 0) */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 14, pointerEvents: 'none',
          background: `radial-gradient(90% 70% at 50% 0%, rgba(232,180,94,${(0.16 * pulse * (0.8 + jitter * 0.4)).toFixed(3)}), rgba(232,180,94,0) 70%)`,
        }} />
      </div>
      {/* viền ánh sáng chạy: viền SVG rect */}
      {draw > 0 && (
        <svg width={w} height={CELL_H} viewBox={`0 0 ${w} ${CELL_H}`} style={{ position: 'absolute', left: 0, top: ty, overflow: 'visible' }}>
          <defs>
            <filter id={`blu-glow-${i}`} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={4 + jitter * 2} />
            </filter>
          </defs>
          {/* viền mảnh luôn sáng: hiện dần từng đoạn khi sao chổi đi qua, sau khi ủ nguội thì giữ nguyên */}
          <rect
            x={0.75} y={0.75} width={w - 1.5} height={CELL_H - 1.5} rx={14} fill="none"
            stroke={AMBER} strokeWidth={1.5} pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)}
            opacity={ring * strokeFade}
          />
          {/* sao chổi: lớp quầng + lớp lõi sáng, chạy hết một vòng thì mờ dần theo quá trình ủ nguội */}
          {[0, 1].map((k) => (
            <rect
              key={k}
              x={1.5} y={1.5} width={w - 3} height={CELL_H - 3} rx={14} fill="none"
              stroke={k ? '#ffe3ae' : AMBER}
              strokeWidth={k ? 2.5 : 6}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${TAIL} ${100 - TAIL}`}
              strokeDashoffset={TAIL - head}
              opacity={(1 - interpolate(frame, [start + 8, start + 16], [0, 1], clamp)) * (k ? 1 : 0.8)}
              filter={k ? undefined : `url(#blu-glow-${i})`}
            />
          ))}
        </svg>
      )}
    </div>
  );
};

export const BentoLightUp: React.FC = () => {
  const frame = useCurrentFrame();

  // ③ Sáu ô sáng hết (~96f) thì cả tường đẩy chậm scale 1→1.04, dừng trong 25f, sau đó đứng yên thật sự
  const push = interpolate(frame, [96, 121], [1, 1.04], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });

  // Tiêu đề sáng nhẹ theo ô đầu tiên, giới thiệu bối cảnh
  const titleLit = interpolate(frame, [FIRST, FIRST + 20], [0.25, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  // Sáng hết thì ánh ấm ở nền nhích lên
  const allLit = interpolate(frame, [FIRST + 5 * GAP + 6, FIRST + 5 * GAP + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Backdrop tone="dark" light={{ x: 0.5, y: 0.1 }} accent={AMBER} grain={0} vignette={0.55} />
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse 50% 40% at 50% 62%, rgba(232,180,94,0.10), rgba(232,180,94,0) 70%)',
        opacity: 0.3 + 0.7 * allLit,
      }} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push.toFixed(5)})`, transformOrigin: '960px 540px' }}>
        <div style={{ position: 'absolute', left: LEFT, top: TOP - 132, fontFamily: FONT.sans, opacity: titleLit }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, height: 18 }}>
            <BrandMark size={24} tone="dark" />
            <span style={{ fontFamily: BRAND.font, fontSize: 17, fontWeight: 700, letterSpacing: '0.03em', color: AMBER, opacity: 0.9, lineHeight: 1 }}>{BRAND.name}</span>
          </div>
          <div style={{ marginTop: 10, fontSize: 56, fontWeight: 700, letterSpacing: '-0.03em', color: '#f1efe9', lineHeight: 1 }}>
            {PITCH.en.taglines[2]}
          </div>
        </div>
        {CELLS.map((_, i) => (
          <Cell key={i} i={i} frame={frame} />
        ))}
      </div>
      <Grain opacity={0.08} blend="soft-light" />
    </AbsoluteFill>
  );
};
