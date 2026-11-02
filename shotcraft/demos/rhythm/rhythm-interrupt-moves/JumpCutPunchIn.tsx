// Nhảy cắt đẩy gần ba cấp (jump-cut-punch-in) — dựng nhịp | nhảy cắt Godard / punch-in phim tài liệu.
// FakeDashboard A bố cục cố định, tâm phóng to ghim ở tâm thẻ giữa hàng thứ 2 (Deploys)
// (1071px, 817px). Ba lần cắt cứng không nội suy phóng to từng cấp: bước nhảy tự nó cố ý không có interpolate,
// frame chuyển vào vị trí trong đúng một frame. Mỗi frame nhảy cắt chồng xung làm tối cả khung brightness 0.92 trong 2f làm tick.
// Keyframe: 0–34 scale 1.0 → frame 35 nhảy thẳng 1.6 (35–36 xung làm tối) → frame 70 nhảy thẳng 2.6
// (70–71 xung làm tối) → cấp cuối 86–134 hoàn toàn tĩnh (49f ≥45f).
// Chất cảm: phóng to đi bằng CSS zoom (co giãn cấp bố cục, Chromium raster theo kích thước sau phóng to, 2.6x mép chữ vẫn sắc, Q2);
// hai cấp đầu mỗi cấp có trôi đẩy lại gần cực chậm 0.8% (in-out, đầu cuối không đột biến tốc độ) để định hình không chết, nhảy vẫn là cắt cứng;
// cấp cuối 16f ease-out thu xong thì tĩnh thật. Thẻ mục tiêu là “trạng thái được chọn” thật trong UI (vòng mảnh màu nhấn + quầng mềm),
// lần nhảy thứ ba “chính là nó” vòng chọn đậm lên một bậc; tối góc siết lại theo cấp để ép tầm nhìn về mục tiêu, cả video có 4.5% hạt nhiễu.
import React from 'react';
import { AbsoluteFill, Freeze, useCurrentFrame } from 'remotion';
import { G, FakeDashboard } from '../../_fixtures/Fixtures';
import { EASE, Grain, Vignette, mix, ramp } from '../../_fixtures/Polish';

export const JUMP_CUT_PUNCH_IN_DURATION = 135; // 35f toàn cảnh + 35f trung cảnh + 65f cấp cuối (gồm 49f tĩnh thật)

// Hình học thẻ mục tiêu (thẻ giữa hàng thứ 2 của lưới 3×2):
// thanh bên 220 + lề trong 36; bề rộng thẻ (1920-220-72-56)/3 = 524.67, chiều cao thẻ (1080-72-72-28)/2 = 454
const CARD_L = 220 + 36 + 524.67 + 28; // ≈808.67
const CARD_T = 72 + 36 + 454 + 28; // 590
const CARD_W = 524.67;
const CARD_H = 454;
const ORIGIN_X = CARD_L + CARD_W / 2; // ≈1071
const ORIGIN_Y = CARD_T + CARD_H / 2; // 817

const JUMP_1 = 35;
const JUMP_2 = 70;
const STEPS = [1.0, 1.6, 2.6]; // chênh cấp ≥1.5×, nếu không sẽ đọc như khung hình giật một cái

// Ba cấp cắt cứng (không nội suy)
const stepAt = (f: number): number => (f < JUMP_1 ? 0 : f < JUMP_2 ? 1 : 2);

// Trôi trong cấp: hai cấp đầu in-out đẩy 0.8% trong 35f (cảnh sống), cấp cuối ease-out đẩy 0.8% trong 16f rồi tĩnh
const driftAt = (f: number): number => {
  const st = stepAt(f);
  if (st === 0) return mix(1, 1.008, ramp(f, 0, JUMP_1, EASE.smooth));
  if (st === 1) return mix(1, 1.008, ramp(f, JUMP_1, JUMP_2 - JUMP_1, EASE.smooth));
  return mix(1, 1.008, ramp(f, JUMP_2, 16, EASE.out));
};

// Frame nhảy cắt: xung làm tối 2f (cả khung brightness 0.92)
const pulseAt = (f: number): number =>
  (f >= JUMP_1 && f <= JUMP_1 + 1) || (f >= JUMP_2 && f <= JUMP_2 + 1) ? 0.92 : 1;

export const JumpCutPunchIn: React.FC = () => {
  const frame = useCurrentFrame();
  const st = stepAt(frame);
  const s = STEPS[st]; // hệ số cấp: đi bằng CSS zoom (cấp bố cục, mỗi cấp chỉ đổi một lần)
  const drift = driftAt(frame); // trôi trong cấp: đi bằng transform (mượt dưới pixel, không kích hoạt reflow)
  const b = pulseAt(frame);

  // Vòng chọn: hai cấp đầu tồn tại yên lặng, từ lần nhảy thứ ba “chính là nó” 8f ease-out đậm lên một bậc (lớp phần tử, không động khung hình)
  const lock = ramp(frame, JUMP_2, 8, EASE.out);
  const ringA = mix(0.42, 0.85, lock);
  const haloA = mix(0.07, 0.14, lock);

  return (
    <AbsoluteFill style={{ background: G.canvas, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: b < 1 ? `brightness(${b})` : undefined,
          transform: `scale(${drift})`,
          transformOrigin: `${ORIGIN_X}px ${ORIGIN_Y}px`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            // zoom phóng to cả left/top của chính nó: left = O/s − O ⇒ tâm phóng to O không dịch trên màn hình (nhảy cắt cùng origin)
            left: ORIGIN_X / s - ORIGIN_X,
            top: ORIGIN_Y / s - ORIGIN_Y,
            width: 1920,
            height: 1080,
            zoom: s,
          }}
        >
          <FakeDashboard variant="A" />
          {/* Trạng thái được chọn của thẻ mục tiêu: vòng mảnh màu nhấn 1.5px + quầng mềm, phóng to cùng bố cục */}
          <div
            style={{
              position: 'absolute',
              left: CARD_L - 5,
              top: CARD_T - 5,
              width: CARD_W + 10,
              height: CARD_H + 10,
              borderRadius: 19,
              border: `1.5px solid rgba(91,99,211,${ringA.toFixed(3)})`,
              boxShadow: `0 0 0 5px rgba(91,99,211,${haloA.toFixed(3)}), 0 18px 48px -18px rgba(91,99,211,${(haloA * 1.6).toFixed(3)})`,
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
      {/* Tối góc ống kính: cấp càng gần ép càng nặng, thu tầm nhìn về thẻ mục tiêu */}
      <Vignette strength={[0.1, 0.14, 0.18][st]} inner={0.52} color="#1a1c24" cx={ORIGIN_X / 1920} cy={0.56} />
      {/* Hạt nhiễu đóng băng khi cấp cuối đẩy xong (86f), đoạn cuối cấp cuối tĩnh thật cấp pixel */}
      <Freeze frame={JUMP_2 + 16} active={frame >= JUMP_2 + 16}>
        <Grain opacity={0.045} />
      </Freeze>
    </AbsoluteFill>
  );
};
