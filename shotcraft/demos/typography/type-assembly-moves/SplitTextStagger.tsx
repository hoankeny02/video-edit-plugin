// Tách chữ từng ký tự rồi trồi lên qua mask (split-text-stagger) — kiểu vào cảnh quen thuộc của GSAP SplitText.
// Tiêu đề "FRAME MOTION." (nửa câu đầu của câu ngắn thương hiệu brand mẫu) tách span theo ký tự, mỗi chữ bọc ngoài một hộp cao bằng dòng overflow:hidden,
// lớp trong từ translateY(115%) lên 0, mỗi chữ 14f Easing.out(cubic), kèm vọt 10%
// rồi 6f hạ xuống (phương án gốc vọt 6%, theo ranh giới cảm nhận được tăng lên 10%). delay = chỉ số ký tự×2f.
// Đường kẻ nền mảnh ở đáy mọc từ trái sang phải ngay frame chữ đầu bật lên, gợi sự tồn tại của đường cắt.
// Keyframe: 0–12 trống hold → 12 chữ đầu bật lên + đường nền bắt đầu mọc → mỗi chữ bật lên từ 12+i*2,
// 14f lên tới -10% vọt → rồi 6f hạ về 0 → chữ cuối (chỉ số 12) chốt hình ở 56f →
// 56–130 đứng yên hoàn toàn (74f ≥ 40f, không có lớp nhiễu từng frame).
//
// Nâng chất cảm: bỏ tiêu đề debug; Backdrop quầng sáng mềm; system SF stack 700, cỡ chữ 120→136;
// đoạn nhô lên nhanh thêm motion blur theo trục y tuỳ vận tốc dọc từng chữ (đứng yên bằng 0); đường nền đổi sang màu nhấn, bề rộng đúng bằng dòng chữ,
// mọc dùng ease-out mạnh; bổ sung thời lượng xuất 130f (workbench gốc suy ra 56f, chữ cuối vừa chốt đã cắt).
import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT as PFONT, ramp } from '../../_fixtures/Polish';

export const SPLIT_TEXT_STAGGER_DURATION = 130;

const TEXT = 'FRAME MOTION.'; // Nửa câu đầu của câu ngắn thương hiệu Frame motion. Craft the shot. (13 ký tự, dài bằng bản gốc)
const START = 12; // Frame chữ đầu bật lên
const RISE = 14; // Thời lượng nhô lên
const SETTLE = 6; // Thời lượng hạ xuống sau vọt
const OVERSHOOT = -10; // Vọt tới -10% (phương án gốc 6%, tăng lên)
const FONT = 136;
const LINE_H = 1.05; // Chiều cao dòng của span (phần trăm translateY lấy đây làm chuẩn)

// Dịch dọc của một ký tự (%): 115 → -10 (out cubic) → 0 (out quad), frame xác định
const charY = (f: number, idx: number): number => {
  const t0 = START + idx * 2;
  if (f < t0 + RISE) {
    return interpolate(f, [t0, t0 + RISE], [115, OVERSHOOT], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  }
  return interpolate(f, [t0 + RISE, t0 + RISE + SETTLE], [OVERSHOOT, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
};

export const SplitTextStagger: React.FC = () => {
  const frame = useCurrentFrame();
  const chars = TEXT.split('');
  // Đường nền: bắt đầu cùng frame chữ đầu bật lên, mọc từ trái sang phải đến 100%
  const lineW = ramp(frame, START, 30, EASE.snappy) * 100;

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden' }}>
      <Backdrop tone="light" light={{ x: 0.42, y: 0.3 }} accent="#5b63d3" grain={0.045} vignette={0.12} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Vùng chứa dòng: đường nền cùng bề rộng với dòng chữ */}
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch' }}>
          <div style={{ display: 'flex' }}>
            {chars.map((c, i) => {
              const y = charY(frame, i);
              // Vận tốc dọc (px/frame) → blur theo trục y
              const vy = Math.abs(charY(frame + 0.5, i) - charY(frame - 0.5, i)) * FONT * LINE_H * 0.01;
              const blur = Math.min(10, vy * 0.32);
              const id = `sts-vb-${i}`;
              return (
                <div
                  key={i}
                  style={{
                    // Hộp mask: phía trên chừa 0.3em không gian đầu chữ để chứa phần vọt, mép dưới chính là đường cắt
                    overflow: 'hidden',
                    height: FONT * 1.35,
                    display: 'flex',
                    alignItems: 'flex-end',
                  }}
                >
                  {blur > 0.3 && (
                    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
                      <filter id={id} x="-10%" y="-50%" width="120%" height="200%">
                        <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
                      </filter>
                    </svg>
                  )}
                  <span
                    style={{
                      display: 'inline-block',
                      fontFamily: PFONT.sans,
                      fontWeight: 700,
                      fontSize: FONT,
                      lineHeight: LINE_H,
                      color: G.ink1,
                      letterSpacing: '-0.015em',
                      transform: `translateY(${y.toFixed(3)}%)`,
                      filter: blur > 0.3 ? `url(#${id})` : undefined,
                    }}
                  >
                    {c === ' ' ? '\u00a0' : c}
                  </span>
                </div>
              );
            })}
          </div>
          {/* Đường nền mảnh: bề rộng mọc từ 0 đến toàn bộ chiều rộng chữ (màu nhấn, gợi đường cắt) */}
          <div style={{ marginTop: 12, height: 3, display: 'flex' }}>
            <div
              style={{
                height: 3,
                width: `${lineW.toFixed(3)}%`,
                borderRadius: 2,
                background: `linear-gradient(90deg, ${G.accent}, #7c83e6)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
