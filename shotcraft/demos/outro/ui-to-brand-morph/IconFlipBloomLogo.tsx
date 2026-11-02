// icon-flip-bloom-logo — biểu tượng lật theo trục Y ép dẹt thành vạch đứng, nở thành mark hình hoa + wordmark quét ra
// Nguồn: perplexity-promo 88–91.5s. Biểu tượng laptop mặt cười anticipation lắc hai cái →
// lật theo trục Y ép dẹt thành vạch đứng (vệt kéo/blur) → lật qua chỗ mỏng nhất nở thành mark hình hoa (cánh hoa xoè ra) →
// wordmark từng chữ từ lớn thu nhỏ vào vị trí (lúc lớn thì mờ, vào vị trí thì rõ, scale+blur liên động).
// Chất cảm: nền sáng ánh sáng mềm + bóng mềm tiếp đất của biểu tượng (đổi theo lắc/lật dẹt).
// Vòng brand: logo đích đổi thành biểu tượng brand mẫu “brand mẫu” — lật qua chỗ mỏng nhất, biểu tượng từ vạch đứng theo cùng một spring overshoot
// mở ra (khung ngắm), sau đó vát xiên hổ phách vạch vào theo 45° (thay cho nhịp thứ hai cánh hoa xoè ra ban đầu); wordmark brand mẫu chữ thường toàn bộ,
// font brand, từng chữ từ lớn thu nhỏ chốt; màu nhấn duy nhất của cả video là vát xiên hổ phách của biểu tượng.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing, spring, useVideoConfig } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, ramp } from '../../_fixtures/Polish';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const ICON_FLIP_BLOOM_LOGO_DURATION = 130;
const MARK = 300; // kích thước biểu tượng (viewBox 128 → khung ngắm nhìn thấy khoảng 244×225)

const SmileLaptop: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={7} y={6} width={26} height={20} rx={3.5} fill="#fff" stroke={G.ink} strokeWidth={3} />
    <circle cx={15.5} cy={13.5} r={2} fill={G.ink} />
    <circle cx={24.5} cy={13.5} r={2} fill={G.ink} />
    <path d="M14 18.5 Q20 23.5 26 18.5" stroke={G.ink} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    <path d="M3.5 31.5 L36.5 31.5" stroke={G.ink} strokeWidth={3.6} strokeLinecap="round" />
  </svg>
);

const WORD = BRAND.name;

export const IconFlipBloomLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- Trục thời gian ----
  // 0–10: biểu tượng ra sân (mờ vào nảy nhẹ)
  // 12–34: anticipation nghiêng tích lực lắc hai cái
  // 34–46: lật theo trục Y ép dẹt thành vạch đứng (scaleX -> 0.04, có vệt kéo)
  // 46–62: lật qua chỗ mỏng nhất biểu tượng mở ra (bloom 0->1 có overshoot), từ 53 vát xiên hổ phách vạch vào
  // 64–100: mark dịch trái nhường chỗ + wordmark từng ký tự quét ra có blur theo hướng
  const FLIP_START = 34;
  const FLIP_MID = 46;
  const BLOOM_END = 62;
  const WORD_START = 66;

  // Ra sân
  const inT = spring({ frame, fps, config: { damping: 13, stiffness: 140, mass: 0.8 } });

  // anticipation: hai lần nghiêng lắc, biên độ tăng dần (-10° / +14°), cuối cùng ép về hướng ngược lại tích lực
  const wobble =
    interpolate(frame, [12, 18, 24, 30, FLIP_START], [0, -12, 14, -18, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.sin),
    });

  // Nửa trước lúc lật: scaleX 1 -> 0.04 (vào nhanh dần), kèm vệt kéo
  const flipIn = interpolate(frame, [FLIP_START, FLIP_MID], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const iconScaleX = interpolate(flipIn, [0, 1], [1, 0.04]);

  // Nở: spring overshoot
  const bloomSpring = spring({
    frame: frame - FLIP_MID,
    fps,
    config: { damping: 11, stiffness: 130, mass: 0.9 },
  });
  const bloom = frame < FLIP_MID ? 0 : bloomSpring;
  // mark từ độ dày vạch đứng mở ra: scaleX 0.04 -> 1
  const markScaleX = interpolate(bloom, [0, 1], [0.04, 1]);
  // Nhịp thứ hai: vát xiên hổ phách vạch vào theo hướng 45° của chính nó (bắt đầu sau khi khung ngắm mở quá nửa)
  const cut = frame < FLIP_MID + 7 ? 0 : spring({ frame: frame - FLIP_MID - 7, fps, config: { damping: 16, stiffness: 170 } });

  // mark dịch trái nhường chỗ (lúc wordmark ra sân)
  const shift = interpolate(frame, [WORD_START - 2, WORD_START + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const markX = interpolate(shift, [0, 1], [0, -471]); // gắn với điểm bắt đầu wordmark +187: cả nhóm lockup căn giữa về thị giác

  const showIcon = frame < FLIP_MID;

  // Khung hình vệt kéo (trong lúc lật vẽ 2 bóng ma)
  const ghosts = frame >= FLIP_START && frame < FLIP_MID ? [0.12, 0.24] : [];

  return (
    <AbsoluteFill style={{ background: G.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.36 }} accent={BRAND.amber} />
      {/* Bóng mềm tiếp đất: giai đoạn biểu tượng lệch theo lắc, lúc lật dẹt thì thu hẹp, sau khi nở thì mờ đi (logo là ký hiệu phẳng, không cần bóng tiếp đất) */}
      <div style={{
        position: 'absolute', left: 960 + markX - 150 * (showIcon ? iconScaleX : markScaleX) + wobble * 2.2, top: 540 + 150,
        width: 300 * (showIcon ? iconScaleX : markScaleX), height: 26, borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(20,22,28,0.22) 0%, rgba(20,22,28,0) 70%)',
        opacity: inT * (1 - ramp(frame, FLIP_MID, 14, EASE.out)),
      }} />
      <div style={{ position: 'relative', width: 1920, height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Vùng chứa biểu tượng / mark */}
        <div
          style={{
            position: 'absolute',
            left: 960 + markX,
            top: 200,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {showIcon ? (
            <>
              {ghosts.map((g, i) => {
                const gs = Math.min(1, iconScaleX + g);
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      transform: `translate(-50%, -50%) scaleX(${gs})`,
                      opacity: 0.22 - i * 0.08,
                      filter: 'blur(6px)',
                    }}
                  >
                    <SmileLaptop size={340} />
                  </div>
                );
              })}
              <div
                style={{
                  transform: `scale(${inT}) rotate(${wobble}deg) scaleX(${iconScaleX})`,
                  transformOrigin: 'center 78%',
                  filter: flipIn > 0.3 ? `blur(${flipIn * 5}px)` : 'none',
                  opacity: inT,
                }}
              >
                <SmileLaptop size={340} />
              </div>
            </>
          ) : (
            <div style={{ transform: `scaleX(${markScaleX})` }}>
              <BrandMark size={MARK} tone="light" cutProgress={cut} />
            </div>
          )}
        </div>

        {/* wordmark: từng chữ từ lớn thu nhỏ vào vị trí — lúc lớn thì mờ, vào vị trí thì rõ (scale + blur liên động), gốc ghim ở đường cơ sở */}
        <div
          style={{
            position: 'absolute',
            left: 960 + markX + 187,
            top: 200,
            transform: 'translateY(-50%)',
            display: 'flex',
            fontFamily: BRAND.font,
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 1,
            color: BRAND.ink,
            letterSpacing: '0.03em',
            whiteSpace: 'nowrap',
          }}
        >
          {WORD.split('').map((ch, i) => {
            const st = WORD_START + i * 2.6; // động tác “từ lớn thu nhỏ” độc lập của mỗi chữ, so le kéo tới 2.6f mới đọc rõ
            const cT = ramp(frame, st, 12, EASE.snappy);
            const op = ramp(frame, st, 5, EASE.out);
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: op,
                  transform: `scale(${(1.9 - 0.9 * cT).toFixed(4)})`,
                  transformOrigin: '50% 78%',
                  filter: cT < 0.995 ? `blur(${((1 - cT) * 14).toFixed(2)}px)` : undefined,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
