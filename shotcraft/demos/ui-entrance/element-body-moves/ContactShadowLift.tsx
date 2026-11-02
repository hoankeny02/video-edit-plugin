// contact-shadow-lift | bóng tiếp xúc nâng khỏi mặt phẳng
//
// Thiết kế lại lần hai (bàn sứ trắng · góc chụp xiên từ trên 2.5D · điểm danh từng thẻ):
// - look = porcelain (trắng lạnh + xanh cobalt). Ba thẻ cảnh quay brand mẫu dọc 440×580 nằm phẳng trên một chiếc bàn sứ trắng chụp xiên từ trên (rotateX ≈ 30°):
//   Whip pan 8f / Crash zoom 12f / Logo sting 24f (vị trí biểu tượng của thẻ được chọn là biểu tượng brand mẫu). Thủ pháp tự nó được làm thành vật lý thật:
//   thẻ nâng translateZ dọc pháp tuyến mặt bàn, bóng là một lớp thực thể khác "nằm trên mặt bàn z=0" — lõi tiếp xúc (nhỏ mà đặc, gần như sát mép)
//   khi nâng lên thì lớn ra, mờ đi, nhạt đi và lệch về phía ngược sáng (dưới phải); bóng môi trường (lớn mà mềm) lan ra đồng bộ. Thân thẻ không mang box-shadow,
//   bóng ở lại trên bàn, nên khoảng cách "tờ giấy rời bàn" được bóng chứng minh, chứ không phải do scale gợi ý.
// - Nhịp "quét—quét—chọn": hai thẻ đầu là điểm danh nhẹ nhàng (nâng 10f out-cubic → lơ lửng 14f → hạ về 8f in-cubic + 2f nén nhẹ khựng lại),
//   thẻ thứ ba là được chọn: nâng chậm hơn cao hơn (14f, lò xo ngồi xuống, vượt nhẹ một lần), dừng trên không không hạ về, viền xanh cobalt + dấu tick bật ra,
//   trở thành nhân vật chính duy nhất của poster kết. Mỗi lần chỉ một thẻ rời bàn (P4), hai thẻ còn lại đồng bộ tối nhẹ nhường chỗ.
// - Máy quay: cả đoạn góc xiên từ trên chỉnh lại cực chậm (30°→26°) + dịch ngang theo thẻ được điểm danh ±40px (mượt, không đổi tốc đột ngột).
//
// Bảng thời gian (30fps, tổng 150f):
//   0–16    chuẩn bị: mặt bàn, ba thẻ đã vào vị trí, tiêu đề nhô lên từng từ
//   16–50   điểm danh 1: nâng 16–26, lơ lửng, hạ về 40–48, khựng 48–50
//   50–84   điểm danh 2: như trên
//   86–100  chọn 3: nâng 14f (spring damping 16, ~3% vượt), từ 100f lơ lửng thở
//   96–118  dư âm: viền xanh cobalt, dấu tick bật ra (vẽ nét dấu tick), ô nhịp đồng bộ nhuộm xanh cobalt
//   118–150 hold: thẻ được chọn dừng trên không, đẩy cảnh cực chậm
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, springAt, type } from '../../_fixtures/Look';
import { BrandMark } from '../../_fixtures/Brand';

export const CONTACT_SHADOW_LIFT_DURATION = 150;

const L = LOOKS.porcelain;

// ───────────── Bố cục (hệ tọa độ mặt bàn, px) ─────────────
const CARD_W = 420;
const CARD_H = 600;
const GAP = 60;
const DESK_W = 3 * CARD_W + 2 * GAP; // 1448
const DESK_H = CARD_H;
const RADIUS = 30;

// ───────────── Nâng lên ─────────────
const LIFT_Z = 96; // độ nâng dọc pháp tuyến mặt bàn (trên màn hình dịch chuyển thấy được khoảng 40–50px, lớn hơn nhiều so với ngưỡng dưới 28px của tiền lệ)
const LIFT_S = 1.05;
const SCANS = [16, 50]; // điểm bắt đầu điểm danh hai thẻ đầu
const PICK = 86; // điểm bắt đầu chọn thẻ thứ ba

const outCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const inCubic = (t: number) => Math.pow(Math.min(1, Math.max(0, t)), 3);

// Điểm danh (sẽ hạ về): trả về lift 0→1→0 và scale (gồm khựng khi hạ xuống)
const scanMotion = (t: number) => {
  if (t < 0 || t >= 34) return { lift: 0, s: 1 };
  const up = outCubic(t / 10);
  const down = inCubic((t - 24) / 8);
  const lift = up - down;
  let s = 1 + (LIFT_S - 1) * lift;
  if (t >= 32) s = 0.99 + 0.01 * outCubic((t - 32) / 2); // 2f nén nhẹ khựng lại rồi về 1
  else if (t >= 31) s = 0.99;
  const hover = t >= 10 && t < 24 ? Math.sin(((t - 10) / 14) * Math.PI) : 0;
  return { lift: lift + 0.05 * hover, s };
};

// Chọn (không hạ về): lò xo nâng lên + lơ lửng thở
const pickMotion = (f: number) => {
  if (f < PICK) return { lift: 0, s: 1 };
  const k = springAt(f, PICK, { damping: 16, stiffness: 120 });
  const breathe = f > PICK + 16 ? 0.04 * Math.sin(((f - PICK - 16) / 40) * Math.PI * 2) * ramp(f, PICK + 16, 20, EASE.smooth) : 0;
  const lift = 1.15 * k + breathe;
  return { lift, s: 1 + (LIFT_S - 1) * Math.min(1.2, k) };
};

const motionOf = (i: number, f: number) => (i < 2 ? scanMotion(f - SCANS[i]) : pickMotion(f));

// ───────────── Nội dung ─────────────
// Thẻ cảnh quay: tag = tên cảnh quay, hours = thời lượng (frame), days = rơi vào những nhịp nào (giữ nguyên tên trường cũ)
type Focus = { tag: string; hours: string; note: string; days: number[]; glyph: 'whip' | 'zoom' | 'sting' };
const CARDS: Focus[] = [
  { tag: 'Whip pan', hours: '8f', note: 'A blurred hand-off between two scenes.', days: [0, 1, 0, 1, 0, 0, 0], glyph: 'whip' },
  { tag: 'Crash zoom', hours: '12f', note: 'Punch in on the number that matters.', days: [1, 0, 1, 0, 1, 1, 0], glyph: 'zoom' },
  { tag: 'Logo sting', hours: '24f', note: 'Lands the mark on the final downbeat.', days: [1, 1, 1, 1, 1, 0, 0], glyph: 'sting' },
];

// whip = vạch tốc độ lia ngang, zoom = góc ngắm của đẩy cảnh; sting (cú logo cuối video) dùng thẳng biểu tượng brand mẫu (biểu tượng không đổi màu theo trạng thái được chọn)
const Glyph: React.FC<{ kind: Focus['glyph']; color: string }> = ({ kind, color }) =>
  kind === 'sting' ? (
    <BrandMark size={46} tone="light" />
  ) : (
    <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      {kind === 'whip' && <path d="M3 8h11M6 12h14M3 16h11M16 8.5l4 3.5-4 3.5" />}
      {kind === 'zoom' && (<><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /><circle cx={12} cy={12} r={2.4} /></>)}
    </svg>
  );

const DAYS = ['1', '2', '3', '4', '5', '6', '7']; // số nhịp (giữ nguyên tên biến cũ)

const CardFace: React.FC<{ d: Focus; sel: number; check: number }> = ({ d, sel, check }) => {
  const tint = (a: number) => alpha(sel > 0.5 ? L.accent : L.ink, a);
  return (
    <div style={{ position: 'absolute', inset: 0, padding: '44px 46px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{
          width: 80, height: 80, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: tint(0.07), border: `1px solid ${tint(0.08)}`,
        }}>
          <Glyph kind={d.glyph} color={sel > 0.5 ? L.accent : L.ink2} />
        </div>
        {/* dấu tick được chọn */}
        <div style={{
          width: 58, height: 58, borderRadius: 29, background: L.accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${check.toFixed(4)})`, opacity: Math.min(1, check * 2), boxShadow: `0 8px 20px -6px ${alpha(L.accent, 0.7)}`,
        }}>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={22} strokeDashoffset={22 * (1 - Math.min(1, Math.max(0, check * 1.2 - 0.2)))} />
          </svg>
        </div>
      </div>
      <div style={{ ...type(26, 650, { caps: true }), letterSpacing: '0.14em', color: L.ink2, marginTop: 44 }}>{d.tag}</div>
      <div style={{ ...type(160, 780), color: L.ink, letterSpacing: '-0.055em', marginTop: 14, lineHeight: 0.92 }}>{d.hours}</div>
      <div style={{ ...type(32, 500), color: L.ink2, marginTop: 22, lineHeight: 1.32 }}>{d.note}</div>
      <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
        {d.days.map((on, k) => (
          <div key={k} style={{
            flex: 1, height: 52, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: on ? (sel > 0.5 ? L.accent : alpha(L.ink, 0.82)) : alpha(L.ink, 0.05),
            color: on ? '#fff' : L.ink3, ...type(22, 650),
          }}>
            {DAYS[k]}
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────────── Thân chính ─────────────
export const ContactShadowLift: React.FC = () => {
  const frame = useCurrentFrame();
  const motions = [0, 1, 2].map((i) => motionOf(i, frame));
  const lifts = motions.map((m) => Math.max(0, Math.min(1, m.lift)));

  // Máy quay: góc xiên từ trên chỉnh lại chậm + dịch ngang theo thẻ được điểm danh; sau khi chọn đẩy lại gần cực chậm
  const tilt = 24 - 4 * ramp(frame, 0, 150, EASE.smooth);
  const follow = lifts.reduce((acc, l, i) => acc + l * (1 - i) * 40, 0);
  const push = 1 + 0.025 * ramp(frame, PICK, 64, EASE.smooth);

  const sel = ramp(frame, PICK + 10, 10, EASE.out);
  const check = frame < PICK + 14 ? 0 : springAt(frame, PICK + 14, { damping: 13, stiffness: 220 });

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.05 }} fill={null} grain={0.045} vignette={0.2} />

      {/* tiêu đề (không gian màn hình, không vào 3D) */}
      <div style={{ position: 'absolute', top: 92, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ ...type(24, 600, { mono: true }), letterSpacing: '0.16em', color: L.ink3, opacity: ramp(frame, 0, 14, EASE.out) }}>
          SHOT RECIPES · LAUNCH FILM
        </div>
        <div style={{ ...type(120, 760), color: L.ink, marginTop: 18 }}>
          <TextReveal text="Pick your shot." by="word" start={2} each={18} gap={4} />
        </div>
      </div>

      {/* mặt bàn: mặt phẳng 3D chụp xiên từ trên */}
      <div style={{ position: 'absolute', inset: 0, perspective: 2600, perspectiveOrigin: '50% 34%' }}>
        <div style={{
          position: 'absolute', left: (1920 - DESK_W) / 2, top: 350, width: DESK_W, height: DESK_H,
          transformStyle: 'preserve-3d',
          transform: `translateX(${follow.toFixed(2)}px) scale(${push.toFixed(5)}) rotateX(${tilt.toFixed(3)}deg)`,
          transformOrigin: '50% 60%',
        }}>
          {/* lưới chấm mặt bàn: để mặt phẳng "mặt bàn" có phối cảnh thực chất dưới góc chụp xiên (xa thưa gần dày), bốn phía mờ dần */}
          <div style={{
            position: 'absolute', left: -700, top: -520, width: DESK_W + 1400, height: DESK_H + 1000,
            backgroundImage: `radial-gradient(circle, ${alpha(L.ink, 0.13)} 1.6px, transparent 2.2px)`, backgroundSize: '44px 44px',
            backgroundPosition: '-6px 14px',
            WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 52%, #000 30%, transparent 78%)',
          }} />
          {CARDS.map((d, i) => {
            const { lift, s } = motions[i];
            const l = Math.max(0, lift);
            const x = i * (CARD_W + GAP);
            const others = Math.max(0, ...lifts.filter((_, k) => k !== i));
            return (
              <React.Fragment key={i}>
                {/* bóng môi trường: bóng lớn mà mềm trên mặt bàn, lan ra theo độ nâng, lệch về phía ngược sáng (dưới phải) */}
                <div style={{
                  position: 'absolute', left: x, top: 0, width: CARD_W, height: CARD_H, borderRadius: RADIUS,
                  background: alpha(L.shadow, 0.09 + 0.13 * l),
                  filter: `blur(${(14 + 40 * l).toFixed(1)}px)`,
                  transform: `translate3d(${(10 + 40 * l).toFixed(1)}px, ${(16 + 60 * l).toFixed(1)}px, 0.5px) scale(${(1.0 + 0.06 * l).toFixed(4)})`,
                }} />
                {/* lõi tiếp xúc: nhỏ mà đặc sát mép, nâng lên thì lớn ra, mờ đi, nhạt đi */}
                <div style={{
                  position: 'absolute', left: x, top: 0, width: CARD_W, height: CARD_H, borderRadius: RADIUS,
                  background: alpha(L.shadow, 0.32 - 0.18 * l),
                  filter: `blur(${(3 + 22 * l).toFixed(1)}px)`,
                  transform: `translate3d(${(2 + 18 * l).toFixed(1)}px, ${(4 + 36 * l).toFixed(1)}px, 1px) scale(${(0.99 + 0.05 * l).toFixed(4)})`,
                }} />
                {/* thân thẻ: nâng dọc pháp tuyến, không mang box-shadow (bóng ở lại trên bàn) */}
                <div style={{
                  position: 'absolute', left: x, top: 0, width: CARD_W, height: CARD_H, borderRadius: RADIUS, overflow: 'hidden',
                  transform: `translate3d(0, 0, ${(2 + LIFT_Z * lift).toFixed(2)}px) scale(${s.toFixed(4)})`,
                  background: 'linear-gradient(180deg, #ffffff 0%, #f8faff 100%)',
                  border: `1px solid ${alpha(L.ink, 0.07)}`, boxSizing: 'border-box',
                  boxShadow: `inset 0 1px 0 #ffffff${i === 2 ? `, inset 0 0 0 ${(3 * sel).toFixed(2)}px ${L.accent}` : ''}`,
                }}>
                  <CardFace d={d} sel={i === 2 ? sel : 0} check={i === 2 ? check : 0} />
                  {/* nhường chỗ tối đi: khi thẻ khác rời bàn thì thẻ này hơi chìm xuống */}
                  <div style={{ position: 'absolute', inset: 0, background: alpha('#dfe5ef', 1), opacity: others * 0.22, mixBlendMode: 'multiply' }} />
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

    </AbsoluteFill>
  );
};
