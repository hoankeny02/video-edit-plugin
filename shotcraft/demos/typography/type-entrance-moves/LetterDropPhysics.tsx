// Ký tự rơi chồng chất (letter-drop-physics) — FallingLetterAnimation.
// Tên thương hiệu "Brand" (BRAND.short) 9 ký tự xếp thành một dòng theo bề rộng chữ tự nhiên của font (bố cục flex chỉ lo ô, mọi chuyển động đi qua transform không đổi dàn trang),
// ký tự thứ i rơi từ frame 4+36·(1−(1−i/8)^1.5) (khoảng cách 6.5→1.6f càng lúc càng dày, R2 tăng tốc cứng):
// ① trọng lực tăng tốc y = D*(t/24)^2 rơi 720px xuống mặt đất, trong lúc rơi kéo giãn dọc theo vận tốc + motion blur dọc;
// ② sau khi chạm đất nảy suy giảm 2 lần (cao 30% / 9%, ghép đoạn parabol 4u(1-u)), mỗi lần chạm đất ép dẹt (squash)
//    và nảy lại có giảm chấn; khoảnh khắc chạm đất rotate tới góc nghiêng nhỏ ±6° theo seed hash rồi giữ (đứng nghiêng ngả);
//    dưới chân mỗi ký tự một bóng tiếp xúc: cách đất càng cao càng lớn càng mờ càng nhạt, chạm đất thu thành một vệt nhỏ và đặc;
// ③ frame 110 một nhịp: trước tiên 2f hít vào phồng lên 1.06, rồi 6f ease-out cả nhóm chỉnh tề về thẳng (rotate→0, lệch vị trí→0,
//    scale 1.06→1), phụ đề "Every shot lands on the beat." nổi lên sau đó; frame 116–150 đứng yên thật (≥34f) kết thúc.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { G } from '../../_fixtures/Fixtures';
import { Backdrop, EASE, FONT, Grain, SpeedBlur, mix, ramp, tracking } from '../../_fixtures/Polish';
import { BRAND } from '../../_fixtures/Brand';

export const LETTER_DROP_PHYSICS_DURATION = 150;

// Giả ngẫu nhiên xác định
const h = (n: number) => {
  const s = Math.sin(n * 127.3) * 43758.5453;
  return s - Math.floor(s);
};

const WORD = BRAND.short; // 'Thương hiệu' (không có chữ thò xuống, toàn bộ đường cơ sở sát đất)
const SIZE = 176; // Cỡ chữ
const FLOOR_Y = 600; // Đường mặt đất (đường cơ sở ký tự)
const BASE = Math.round(SIZE * 0.886); // Từ đỉnh hộp dòng chữ tới đường cơ sở (SF Pro, lineHeight 1 đo thực)
const ROW_TOP = FLOOR_Y - BASE; // Đỉnh hộp dòng chữ: đường cơ sở đúng đặt trên đường mặt đất

const PAD = 200; // Mở rộng ra ngoài lớp motion blur
const DROP = 720; // Khoảng cách rơi
const T_FALL = 24; // Thời gian rơi tới mặt đất
const T_B1 = 16; // Thời lượng nảy lần một (cao 30%)
const T_B2 = 8; // Thời lượng nảy lần hai (cao 9%)
const SNAP = 110; // Một nhịp chỉnh tề về thẳng
const SNAP_DUR = 6;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// Frame bắt đầu rơi: lệch pha không đều, càng lúc càng dày
const startOf = (i: number) => 4 + 36 * (1 - Math.pow(1 - i / (WORD.length - 1), 1.5));

// Dịch dọc của một ký tự (so với mặt đất, âm = ở phía trên)
const dropY = (t: number): number => {
  if (t <= 0) return -DROP;
  if (t < T_FALL) return -DROP + DROP * (t / T_FALL) ** 2; // Trọng lực tăng tốc
  if (t < T_FALL + T_B1) {
    const u = (t - T_FALL) / T_B1;
    return -DROP * 0.3 * 4 * u * (1 - u); // Nảy 1: 30%
  }
  if (t < T_FALL + T_B1 + T_B2) {
    const u = (t - T_FALL - T_B1) / T_B2;
    return -DROP * 0.09 * 4 * u * (1 - u); // Nảy 2: 9%
  }
  return 0;
};

// Lượng ép dẹt khi chạm đất: ba lần chạm đất (chạm đất / rơi sau nảy một / rơi sau nảy hai) mỗi lần một dao động giảm chấn, cường độ 1 / 0.45 / 0.18
const IMPACTS: [number, number][] = [
  [T_FALL, 1],
  [T_FALL + T_B1, 0.45],
  [T_FALL + T_B1 + T_B2, 0.18],
];
const squashAt = (t: number) => {
  let s = 0;
  for (const [t0, k] of IMPACTS) {
    const d = t - t0;
    if (d < 0 || d > 16) continue;
    s += k * Math.exp(-d / 2.6) * Math.cos(d * 0.85);
  }
  return s;
};

export const LetterDropPhysics: React.FC = () => {
  const frame = useCurrentFrame();
  // Frame 110 về thẳng: 108–110 hít vào phồng lên, 110–116 ease-out hạ xuống
  const inhale = ramp(frame, SNAP - 2, 2, EASE.out);
  const snap = ramp(frame, SNAP, SNAP_DUR, EASE.snappy);
  const snapRot = ramp(frame, SNAP, SNAP_DUR + 2, EASE.overshoot); // Góc nghiêng về thẳng kèm một chút vọt
  const pulse = 0.06 * inhale * (1 - snap);
  // Phụ đề: nổi lên sau khi về thẳng
  const sub = ramp(frame, SNAP + 4, 18, EASE.out);

  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', position: 'relative', fontFamily: FONT.sans }}>
      <Backdrop tone="light" light={{ x: 0.5, y: 0.16 }} grain={0} vignette={0.16} />

      {/* Mặt đất: dưới đường chân trời là một mặt bàn đậm dần xuống dưới + đường chân trời đường tóc mờ ở hai đầu */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: FLOOR_Y, bottom: 0,
        background: 'linear-gradient(180deg, rgba(40,42,52,0.035) 0%, rgba(40,42,52,0.012) 30%, rgba(40,42,52,0) 64%)',
      }} />
      <div style={{
        position: 'absolute', left: 160, right: 160, top: FLOOR_Y, height: 1,
        background: 'linear-gradient(90deg, rgba(20,22,28,0) 0%, rgba(20,22,28,0.16) 22%, rgba(20,22,28,0.16) 78%, rgba(20,22,28,0) 100%)',
      }} />
      <div style={{
        position: 'absolute', left: 160, right: 160, top: FLOOR_Y + 1, height: 1,
        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 30%, rgba(255,255,255,0.7) 70%, rgba(255,255,255,0) 100%)',
      }} />

      {/* Dòng chữ: flex xếp ô theo bề rộng chữ tự nhiên, ký tự trong mỗi ô chỉ làm transform */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: ROW_TOP, height: SIZE,
        display: 'flex', justifyContent: 'center',
        fontSize: SIZE, fontWeight: 800, lineHeight: 1, letterSpacing: tracking(SIZE, true), color: G.ink1,
      }}>
        {WORD.split('').map((ch, i) => {
          const t = frame - startOf(i);
          const y = dropY(t);
          const vy = dropY(t + 0.5) - dropY(t - 0.5);
          const air = -y; // Độ cao rời đất
          // Khoảnh khắc chạm đất nghiêng tới góc nhỏ seed (±6°), trước khi chạm đất là 0; snap một nhịp chỉnh tề về 0
          const tiltTarget = (h(i + 1) - 0.5) * 12;
          const landP = EASE.out(clamp01((t - T_FALL) / 6));
          const rot = tiltTarget * landP * (1 - snapRot);
          // Đứng nghiêng = một góc đáy chạm đất: theo góc nghiêng nhấc chữ lên sin|θ|·nửa bề rộng chữ, góc đáy luôn sát đất không xuyên mặt đất
          const jitter = -Math.sin((Math.abs(rot) * Math.PI) / 180) * 48;
          // Kéo giãn (vận tốc rơi) + ép dẹt (chạm đất), bảo toàn thể tích: scaleX ≈ 1/scaleY
          const stretch = Math.min(1, Math.abs(vy) / 60) * 0.1 * (t < T_FALL ? 1 : 0.6);
          const sq = squashAt(t);
          const sy = (1 + stretch) * (1 - 0.2 * sq) + pulse;
          const sx = (1 - stretch * 0.55) * (1 + 0.15 * sq) + pulse;
          // Bóng tiếp xúc: sát đất nhỏ và đặc, cách đất lớn mờ và nhạt; chưa vào khung hầu như không thấy
          const lift = clamp01(air / 420);
          const shOp = (t < 0 ? 0 : 0.2) * (1 - lift * 0.85) * clamp01((t + 2) / 8);
          const shW = mix(0.74, 1.3, lift) * (1 + 0.12 * Math.max(0, sq));
          const shBlur = mix(7, 28, lift);
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
              {/* Chữ giữ chỗ: chống ra bề rộng chữ tự nhiên, không nhìn thấy */}
              <span style={{ visibility: 'hidden' }}>{ch}</span>
              {/* Bóng tiếp xúc */}
              <div style={{
                position: 'absolute', left: '50%', top: BASE - 7, width: '84%', height: 14,
                transform: `translateX(-50%) scaleX(${shW.toFixed(3)})`,
                borderRadius: '50%', background: 'rgba(22,24,34,1)',
                opacity: shOp, filter: `blur(${shBlur.toFixed(1)}px)`,
              }} />
              {/* Lớp chuyển động: dịch chuyển ở ngoài, blur đi theo (đoạn rơi đủ lượng, đoạn nảy giảm một nửa, tránh lúc chạm đất nhoè thành một cục); ép dẹt / nghiêng quanh điểm chạm đất */}
              {/* Lớp blur mở rộng PAD xung quanh: vùng filter SVG tính theo hộp phần tử, hộp quá sát sẽ cắt vệt kéo thành cạnh cứng */}
              <div style={{
                position: 'absolute', left: -PAD, right: -PAD, top: -PAD, bottom: -PAD,
                transform: `translateY(${(y + jitter).toFixed(2)}px)`,
              }}>
                <SpeedBlur vx={0} vy={vy} amount={t < T_FALL ? 0.26 : 0.12} max={16}>
                  <div style={{
                    position: 'absolute', left: PAD, right: PAD, top: PAD, bottom: PAD, textAlign: 'center',
                    transform: `rotate(${rot.toFixed(3)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
                    transformOrigin: '50% 86%',
                  }}>
                    {ch}
                  </div>
                </SpeedBlur>
              </div>
            </span>
          );
        })}
      </div>

      {/* Phụ đề: dấu chấm câu sau một nhịp về thẳng */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: FLOOR_Y + 70, textAlign: 'center',
        fontSize: 36, fontWeight: 500, letterSpacing: tracking(36), color: G.ink2,
        opacity: sub, transform: `translateY(${((1 - sub) * 10).toFixed(2)}px)`,
      }}>
        Every shot lands on the beat.
      </div>

      <Grain opacity={0.05} />
    </div>
  );
};
