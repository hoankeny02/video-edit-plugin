// Kiểu E phanh gấp whip-brake — các thẻ dự án thật xếp thành hành lang ngang dài, vút qua 7 thẻ rồi ở thẻ đích (card4-hires texture độ phân giải cao)
// phanh gấp, đuôi dài trượt vào đúng chỗ. Hợp với điểm đáp là cảnh quay "cần đọc nội dung": đuôi dài cho mắt một con dốc để đuổi kịp.
//
// Thiết kế lại vòng hai (giấy ấm · hành lang chỉ mục + bộ đếm cơ học):
// - look = paper (giấy trắng ấm · mực · đỏ son). Khung hình không còn chỉ là một hàng thẻ: trên trái là **bộ đếm chỉ mục** "Nº 02 / 10",
//   số serif 150px là một bánh xe cuộn cơ học — chữ số cuộn liên tục theo vị trí hành lang (hàng đơn vị chuyển động dọc blur theo tốc độ cuộn, tới 9 thì nhớ),
//   lúc vút qua các số quay vù vù, khi phanh gấp càng quay càng chậm, cuối cùng "cạch" một tiếng dừng ở 09; chuyển động và dàn trang là cùng một đường cong.
// - Một "đầu phát" đỏ son cố định trên đường giữa khung hình (tam giác phía trên + đường dọc mảnh như sợi tóc), phía dưới hành lang một thước chia chạy theo hành lang
//   (mỗi thẻ một vạch lớn + số thứ tự đều chữ, giữa là các vạch nhỏ): khi vút qua vạch chia nhoè thành một mảng, khi phanh gấp đầu phát "kẹt" vào ô thứ 09.
// - Tốc độ: một đường cong vận tốc v(u) = V0·e^(−6u/60)·smoothstep(0,3,u) tích phân mà ra — 3f xuất phát, sau đó giảm đơn điệu
//   (70% quãng đầu ≈12f đoạn nhoè, 30% quãng sau 48f đuôi dài), cả hành trình vận tốc liên tục không giật ngược; làm vệt kéo có hướng theo vận tốc tức thời.
// - Dừng hẳn: thẻ đích nhấc lên phóng 1.2× (texture độ phân giải cao, chữ đọc được), bóng to và nhoè hơn, hai thẻ bên lùi về 45% và thu nhỏ nhẹ về sau;
//   phía dưới đầu phát hiện ra tên phân khu của thẻ đó "Efficient Models".
//
// Bảng thời gian (30fps, tổng 130f):
//   0–24    hold điểm xuất phát: thẻ thứ 02 ở dưới đầu phát, bộ đếm 02
//   24–36   vút hết tốc lực (đoạn nhoè, đỉnh ~300px/f, bộ đếm quay vù vù)
//   36–84   phanh gấp đuôi dài trượt vào ô thứ 09
//   80–98   thẻ đích nhấc lên 1→1.2, thẻ lân cận lùi tối đi; tên phân khu nhô lên từ 88f
//   98–130  hold đứng yên thật
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import layout from '../../_textures/live-layout.json';
import { EASE, FONT, ramp, mix, velocity, softShadow, SpeedBlur } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, type, SERIF } from '../../_fixtures/Look';

export const WHIPBRAKE_DUR = 130;

const L = LOOKS.paper;
const cards = layout.projects.cards;
// Thứ tự hành lang: thẻ đích card4 (độ phân giải cao) xếp ở vị trí thứ 9, vị trí thứ 10 là thẻ kế tiếp thật
const RAIL = [cards[0], cards[1], cards[2], cards[4], cards[5], cards[6], cards[7], cards[8], null, cards[9]];
const TARGET_I = 8;
const START_I = 1;
const CARD_W = 460;
const GAP = 64;
const PITCH = CARD_W + GAP;
const RAIL_Y = 318;
const CARD_H = 402; // 460 × 312/357
const LEFT0 = 960 - CARD_W / 2 - START_I * PITCH; // điểm xuất phát: thẻ thứ 02 ở giữa
const END = (TARGET_I - START_I) * PITCH;
const T0 = 24;

// Bảng tích phân đường cong vận tốc (tính trước xác định, bước 0.05f): 3f smoothstep xuất phát, sau đó giảm e^(−6u/60)
const STEP = 0.05;
const TABLE = (() => {
  const n = Math.round(60 / STEP);
  const vel = (u: number) => {
    const r = Math.min(1, u / 3);
    return Math.exp((-6 * u) / 60) * r * r * (3 - 2 * r);
  };
  const out = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) out[i] = out[i - 1] + ((vel((i - 1) * STEP) + vel(i * STEP)) / 2) * STEP;
  const total = out[n];
  for (let i = 0; i <= n; i++) out[i] /= total;
  return out;
})();
const progress = (u: number) => {
  if (u <= 0) return 0;
  if (u >= 60) return 1;
  const x = u / STEP;
  const i = Math.floor(x);
  return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i);
};
const dxAt = (f: number) => END * progress(f - T0);
// Giá trị bộ đếm: số thứ tự của thẻ dưới đầu phát (liên tục, bắt đầu từ 1)
const indexAt = (f: number) => START_I + 1 + dxAt(f) / PITCH;

// Một chữ số của bánh xe cơ học: dải số dọc, blur dọc theo tốc độ quay
const DIGIT = 150;
const Wheel: React.FC<{ pos: number; speed: number }> = ({ pos, speed }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = ((pos % 10) + 10) % 10;
  const blur = Math.min(14, speed * DIGIT * 0.2);
  return (
    <span style={{
      display: 'inline-block', width: '0.6em', height: '1em', overflow: 'hidden', position: 'relative', verticalAlign: 'top',
      // Cảm giác ống cuộn: mép trên dưới mờ dần (chữ số quay ra từ trong ống, không phải bị khung cứng cắt)
      WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
      maskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
    }}>
      {blur > 0.3 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={`wb${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} /></filter>
        </svg>
      )}
      <span style={{
        position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', lineHeight: 1,
        transform: `translateY(${(-p).toFixed(4)}em)`, filter: blur > 0.3 ? `url(#wb${id})` : undefined,
      }}>
        {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d, k) => <span key={k} style={{ height: '1em', textAlign: 'center' }}>{d}</span>)}
      </span>
    </span>
  );
};

export const WhipBrakeReal: React.FC = () => {
  const frame = useCurrentFrame();
  const dx = dxAt(frame);
  const v = velocity(dxAt, frame);

  // Bộ đếm: hàng đơn vị cuộn liên tục, hàng chục chỉ nhớ khi hàng đơn vị 9→0
  const idx = indexAt(frame);
  const ones = idx % 10;
  const tens = Math.floor(idx / 10) + Math.max(0, ones - 9);
  const iv = Math.abs(velocity(indexAt, frame));

  // Lấy nét khi dừng hẳn
  const lift = ramp(frame, 80, 18, EASE.out);
  const dim = ramp(frame, 82, 16, EASE.out);
  const label = ramp(frame, 88, 16, EASE.snappy);
  const targetScale = mix(1, 1.2, lift);

  const cardStyle = (k: number): React.CSSProperties => ({
    position: 'absolute', left: LEFT0 + k * PITCH, top: RAIL_Y, width: CARD_W, borderRadius: 12,
    boxShadow: softShadow(8, { color: L.shadow, strength: 0.9 }),
    opacity: k === TARGET_I ? 1 : 1 - 0.55 * dim,
    transform: k !== TARGET_I && dim > 0 ? `scale(${(1 - 0.04 * dim).toFixed(4)})` : undefined,
  });

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: L.bg[1] }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.25 }} fill={null} />

      {/* Hành lang (thế giới): thẻ + thước chia, cả khối dịch theo máy quay, kéo vệt ngang theo tốc độ */}
      <SpeedBlur vx={-v} amount={0.085} max={64}>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${(-dx).toFixed(2)}px)` }}>
          {RAIL.map((c, k) => (c ? (
            <Img key={c.file} src={staticFile(`textures/live/${c.file}`)} style={cardStyle(k)} />
          ) : (
            <Img key="target" src={staticFile('textures/live/card4-hires.png')} style={{
              ...cardStyle(k), top: RAIL_Y - 12 * lift, transform: lift > 0 ? `scale(${targetScale.toFixed(4)})` : undefined,
              boxShadow: softShadow(mix(8, 44, lift), { color: L.shadow, strength: 1.3 }), zIndex: 2,
            }} />
          )))}
          {/* Thước chia: mỗi thẻ một vạch lớn + số thứ tự, giữa có 4 vạch nhỏ */}
          <svg width={LEFT0 + RAIL.length * PITCH + 400} height={200} style={{ position: 'absolute', left: 0, top: 812 }}>
            <line x1={LEFT0 - 300} x2={LEFT0 + RAIL.length * PITCH + 200} y1={0} y2={0} stroke={alpha(L.ink, 0.22)} strokeWidth={1.5} />
            {Array.from({ length: (RAIL.length + 1) * 5 + 6 }, (_, j) => {
              const x = LEFT0 + CARD_W / 2 + (j - 5) * (PITCH / 5);
              const major = j % 5 === 0;
              return <line key={j} x1={x} x2={x} y1={0} y2={major ? 26 : 12} stroke={alpha(L.ink, major ? 0.5 : 0.22)} strokeWidth={major ? 2 : 1.5} />;
            })}
          </svg>
          {RAIL.map((_, k) => (
            <div key={k} style={{
              position: 'absolute', left: LEFT0 + k * PITCH, width: CARD_W, top: 852, textAlign: 'center',
              fontFamily: FONT.mono, fontSize: 32, fontWeight: 500, color: k === TARGET_I ? L.ink : L.ink3,
              opacity: k === TARGET_I ? 1 : 1 - 0.5 * dim,
            }}>
              {String(k + 1).padStart(2, '0')}
            </div>
          ))}
        </div>
      </SpeedBlur>

      {/* Đầu phát cố định: tam giác đỏ son phía trên + đường dọc mảnh (xuyên qua thước chia) */}
      <svg width={40} height={80} style={{ position: 'absolute', left: 940, top: 770 }}>
        <path d="M6 0 L34 0 L20 18 Z" fill={L.accent} />
        <line x1={20} x2={20} y1={16} y2={70} stroke={L.accent} strokeWidth={2} />
      </svg>
      {/* Sau khi dừng hẳn: tên phân khu hiện dưới đầu phát */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 930, textAlign: 'center', ...type(32, 600, { caps: true }), letterSpacing: '0.16em',
        color: L.accent, opacity: label, transform: `translateY(${((1 - label) * 16).toFixed(2)}px)`,
      }}>
        Efficient Models
      </div>

      {/* Bộ đếm chỉ mục */}
      <div style={{ position: 'absolute', left: 120, top: 70 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...type(30, 600, { caps: true }), color: L.ink2, letterSpacing: '0.18em' }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: L.accent }} />Project index
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1800, top: 64, transform: 'translateX(-100%)', display: 'flex', alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
        <span style={{ fontFamily: SERIF, fontSize: 56, fontStyle: 'italic', color: L.ink3, marginRight: 18, marginTop: 30 }}>Nº</span>
        <span style={{ fontFamily: SERIF, fontSize: DIGIT, fontWeight: 600, color: L.ink, lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', height: '1em' }}>
          <Wheel pos={tens} speed={0} />
          <Wheel pos={ones} speed={iv} />
        </span>
        <span style={{ fontFamily: SERIF, fontSize: 56, color: L.ink3, marginLeft: 16, marginTop: 84 }}>/ 10</span>
      </div>
    </AbsoluteFill>
  );
};
