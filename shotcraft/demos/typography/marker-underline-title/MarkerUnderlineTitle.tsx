// marker-underline-title — sau khi tiêu đề lớn nền trắng chốt hình, bên dưới chữ nghiêng "new" một đường
// gạch chân bút dạ được vẽ từ trái sang phải (nét dày mỏng thay đổi/đầu tròn/hơi lệch/mép xù).
// Bám theo notion-ai.mp4 2.3–3.6s. Trùng với draw-svg-trace trong thư viện, bản này làm chất cảm bút dạ.
// Lớp chất cảm (bản sửa): bổ sung thời lượng xuất 75f (f42 vẽ xong thì đứng yên 33f ≥1s); hai dòng tiêu đề blur-slide lệch pha
// (snappy, dòng hai trễ 4f); nét vẽ thêm kết cấu bút khô xác định — feTurbulence displacement làm mép xù + khoét trắng vụn kiểu bút hết mực,
// màu mực đổi sang gần đen ngả ấm và multiply vào mặt giấy; mặt giấy = nền trắng ấm tương phản thấp + đèn chính + hạt;
// dòng hai = dòng thương hiệu brand mẫu (biểu tượng brand mẫu + tên thương hiệu chữ thường); cả đoạn tiến lại rất chậm 1→1.015.
import React, { useId } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Backdrop, EASE, FONT, ramp } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const MARKER_UNDERLINE_TITLE_DURATION = 75; // Tiêu đề chốt 22f → f32–42 vẽ gạch → đứng yên 33f

const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Nét bút dạ: đường trục hơi lệch + đường viền đổi bề rộng, sinh một lần thành đa giác
const buildStroke = (len: number, seed: number) => {
  const rand = mulberry32(seed);
  const N = 40;
  const top: string[] = [];
  const bot: string[] = [];
  // Sinh trước độ lệch nhẹ (tần số thấp) và độ xù (tần số cao)
  const wob = Array.from({ length: N + 1 }, () => rand() - 0.5);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = t * len;
    // Trục: theo chữ nghiêng hơi dốc lên (trái thấp phải cao, đối chiếu ảnh chụp) + sóng chậm
    const mid = 19 - t * 9 + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.6 + wob[i] * 1.6;
    // Bề rộng: đầu bút hơi mảnh→giữa đầy→cuối bút thu nhọn, thêm độ xù tần số cao
    const wBase = 14 + Math.sin(t * Math.PI) * 6 - Math.max(0, t - 0.86) * 46 - Math.max(0, 0.06 - t) * 70; // Đầu bút mảnh thêm một chút, không còn đầu bằng
    const w = Math.max(2.2, wBase + wob[i] * 3);
    top.push(`${x.toFixed(1)},${(mid - w / 2).toFixed(1)}`);
    bot.push(`${x.toFixed(1)},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};

const LEN = 252;
const PATH = buildStroke(LEN, 77);
const MARKER_INK = '#1b1916'; // Gần đen ngả ấm (mực bút dạ, không phải đen thuần)

export const MarkerUnderlineTitle: React.FC = () => {
  const frame = useCurrentFrame();
  // SVG id sinh theo từng instance, nhiều instance cùng cảnh không bị lẫn tham chiếu («:» của useId không hợp lệ trong url(), cần làm sạch)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const revealId = `reveal-${uid}`;
  const dryId = `dry-${uid}`;

  // Hai dòng tiêu đề lệch pha chốt hình: cùng một tiến độ snappy điều khiển y / blur / opacity
  const line = (delay: number): React.CSSProperties => {
    const e = ramp(frame, delay, 22, EASE.snappy);
    return {
      opacity: Math.min(1, e * 1.4),
      transform: `translateY(${(1 - e) * 36}px)`,
      filter: e < 0.999 ? `blur(${((1 - e) * 8).toFixed(2)}px)` : undefined,
    };
  };

  // Gạch chân: sau khi tiêu đề chốt hình dừng một nhịp thì vẽ, 10 frame từ trái sang phải (tăng tốc một bậc), ease-out
  const draw = interpolate(frame, [32, 42], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const drawE = 1 - Math.pow(1 - draw, 2.2);
  // Cả đoạn tiến lại rất chậm (smooth, vận tốc đầu cuối bằng 0)
  const push = 1 + 0.015 * ramp(frame, 0, 74, EASE.smooth);

  return (
    <AbsoluteFill>
      <Backdrop tone="light" light={{ x: 0.42, y: 0.3 }} vignette={0.12} grain={0.05} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${push})` }}>
        <div style={{
          fontFamily: FONT.sans,
          fontWeight: 700, fontSize: 118, color: '#17181c',
          textAlign: 'center', lineHeight: 1.12, letterSpacing: '-0.028em',
        }}>
          <div style={line(0)}>
            Meet the{' '}
            <span style={{ fontStyle: 'italic', position: 'relative', display: 'inline-block' }}>
              new
              {/* Gạch chân bút dạ: clip hé lộ từ trái sang phải, giữ nguyên độ dày mỏng của chính nét bút */}
              <svg
                width={LEN} height={44} viewBox={`0 0 ${LEN} 44`}
                style={{ position: 'absolute', left: -12, bottom: -20, overflow: 'visible', mixBlendMode: 'multiply' }}
              >
                <defs>
                  <clipPath id={revealId}>
                    <rect x={0} y={-20} width={drawE * (LEN + 6)} height={60} />
                  </clipPath>
                  {/* Kết cấu bút khô: displacement tần số thấp → mép xù; ngưỡng nhiễu tần số cao → khoét trắng vụn (seed cố định, xác định) */}
                  <filter id={dryId} x="-5%" y="-40%" width="110%" height="180%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.09 0.5" numOctaves={2} seed={7} result="warp" />
                    <feDisplacementMap in="SourceGraphic" in2="warp" scale={1.8} xChannelSelector="R" yChannelSelector="G" result="rough" />
                    <feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves={2} seed={19} result="grain" />
                    <feColorMatrix in="grain" type="matrix"
                      values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 11.4" result="holes" />
                    <feComposite in="rough" in2="holes" operator="in" />
                  </filter>
                </defs>
                {draw > 0 && (
                  <g clipPath={`url(#${revealId})`}>
                    <path d={PATH} fill={MARKER_INK} fillOpacity={0.94} filter={`url(#${dryId})`} />
                  </g>
                )}
              </svg>
            </span>
          </div>
          <div style={{ ...line(4), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <BrandMark size={112} tone="light" />
            <span>{BRAND.name}</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
