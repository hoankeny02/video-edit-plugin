// Xung độ đậm chữ (font-weight-pump) — nét chữ tiêu đề dày lên theo nhịp rồi bật lại, như chữ nhảy theo trống bass.
//
// Thiết kế lại lần hai (poster club đêm · chồng chữ vọng):
// - look = aurora (đêm tím sâu · neon tím hồng). Nhân vật chính là "LOUDER" cỡ 250px: lúc tĩnh là nét mảnh độ đậm 250, giữa các chữ để trống
//   (mỗi chữ được ghim trong ô đã dàn theo độ đậm 900), trống vừa đánh nét chữ lập tức căng đầy ô thành chữ đen đặc, rồi suy giảm theo luỹ thừa bật về nét mảnh —
//   "khe hở một nhịp một khép" tự nó chính là nhịp. Chữ không dịch chuyển, không dàn lại, chỉ có thuộc tính đang chuyển động.
// - Nhịp tăng dần (128 BPM, 14f một nhịp, hai ô nhịp + một cú drop):
//   ô nhịp 1 chỉ có chữ chính xung; ô nhịp 2 phía trên và dưới mọc thêm một dòng chữ vọng viền rỗng, trễ hơn chữ chính 2f theo xung, và bị cú va đẩy ra (đi theo);
//   nhịp 9 drop: chữ chính vọt lên 900 rồi không quay về nét mảnh nữa mà chốt ở độ đậm 780, tô gradient tím→hồng, chữ vọng bị đẩy ra rồi trả về vị trí,
//   một dải sáng ngang quét qua (Q4: chỉ cho nhân vật chính một lần) — frame cuối là một tấm poster hoàn chỉnh.
// - Bật lại so le kiểu "giữa thu trước, hai bên thu sau" (cửa sổ suy giảm 9f → 13f), đọc thành cú va lan từ giữa ra hai bên;
//   nhịp 1 mỗi ô nhịp là nhịp nhấn: thêm scaleX +6%, nhuộm hồng. Dưới đáy có bộ step sequencer 8+1 ô làm tham chiếu im lặng (ô nào sáng = nhịp thứ mấy).
// - Không làm cả khung hình bơm / rung theo từng nhịp (tiền lệ rung theo nhịp): chỉ chữ, quầng sáng sau chữ và các ô sequencer động theo nhịp.
//
// Bảng thời gian (30fps, tổng 165f):
//   0–15    chuẩn bị: LOUDER nét mảnh, ô sequencer trống, dòng mở đề (biểu tượng brand mẫu + wordmark) vào chỗ, quầng sáng sau chữ thở rất chậm
//   16–58   ô nhịp 1 gồm 4 nhịp (16/30/44/58), mỗi nhịp có cửa sổ suy giảm 9–13f, khoảng cách nhịp 14f > cửa sổ suy giảm
//   64–72   dòng chữ vọng fade-in, kéo giãn lên xuống
//   72–114  ô nhịp 2 gồm 4 nhịp, chữ vọng trễ 2f theo nhịp, bị đẩy ra 26px
//   128     drop: độ đậm 900 + gradient + dải sáng, trong ~12f rơi về 780 chốt hình; phụ đề (điểm bán hàng của brand mẫu) nhô lên từng từ
//   140–165 hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const FONT_WEIGHT_PUMP_DURATION = 165;

const L = LOOKS.aurora;

const BEATS = [16, 30, 44, 58, 72, 86, 100, 114];
const DROP = 128;
const DOWN = new Set([0, 4]); // Nhịp nhấn của mỗi ô nhịp (nhịp 1)
const TEXT = 'LOUDER';
const SIZE = 240;
const CY = 505; // Tâm dòng chữ chính (hơi cao hơn tâm khung hình, nhường chỗ cho phụ đề và sequencer bên dưới)
const W_REST = 250; // Độ đậm lúc tĩnh (mảnh)
const W_PEAK = 900;
const W_FINAL = 780; // Độ đậm chốt hình sau drop
const DECAY = 9; // Cửa sổ suy giảm của chữ ở giữa
const SPREAD = 1.6; // Mỗi chữ cách xa tâm một chữ thì cửa sổ suy giảm thêm 1.6f
const ECHO_IN = 64;
const ECHO_DY = 0.85 * SIZE; // Khoảng cách dòng chữ vọng
const LAG = 2; // Chữ vọng trễ hơn chữ chính 2f

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const mixRgb = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};

// Đường bao suy giảm luỹ thừa sau khi trúng nhịp: t=0 → 1, t>=decay → đúng bằng 0
const envAt = (frame: number, beat: number, decay: number) => {
  const t = frame - beat;
  if (t < 0 || t >= decay) return 0;
  return Math.pow(1 - t / decay, 0.8);
};
// Đường bao lớn nhất của một frame + số thứ tự nhịp (khoảng cách nhịp 14f > cửa sổ suy giảm dài nhất 13f, cùng một lúc chỉ có một nhịp hoạt động)
const pulse = (frame: number, decay: number) => {
  let env = 0;
  let beat = -1;
  BEATS.forEach((b, i) => {
    const e = envAt(frame, b, decay);
    if (e > env) { env = e; beat = i; }
  });
  return { env, beat };
};
// drop: vọt lên 1 rồi rơi về giá trị chốt (0.75 của 0→1 ≈ độ đậm 780)
const dropEnv = (frame: number, decay: number) => {
  const t = frame - DROP;
  if (t < 0) return 0;
  const fin = (W_FINAL - W_REST) / (W_PEAK - W_REST);
  return fin + (1 - fin) * Math.pow(1 - clamp01(t / (decay + 4)), 1.4);
};

const CHARS = TEXT.split('');
const CENTER = (CHARS.length - 1) / 2;
const GRAD = (i: number) => mixRgb(L.accent, L.accent2, i / (CHARS.length - 1)); // Gradient tím→hồng sau drop (lấy màu theo từng chữ)

// Một dòng chữ: mỗi chữ ghim trong ô độ đậm 900, đậm lên tại chỗ
const Row: React.FC<{ frame: number; lag?: number; outline?: boolean; opacity?: number }> = ({ frame, lag = 0, outline = false, opacity = 1 }) => {
  const f = frame - lag;
  const drop = clamp01(f - DROP + 1) > 0;
  return (
    <div style={{ display: 'flex', whiteSpace: 'pre', ...type(SIZE, W_REST), letterSpacing: '-0.01em', lineHeight: 1, opacity }}>
      {CHARS.map((ch, i) => {
        const decay = DECAY + Math.max(0, Math.abs(i - CENTER) - 0.5) * SPREAD;
        const { env: e0, beat } = pulse(f, decay);
        const de = dropEnv(f, decay);
        const e = Math.max(e0, de);
        const weight = Math.round(W_REST + (W_PEAK - W_REST) * e);
        const down = beat >= 0 && DOWN.has(beat);
        const hitCol = down ? L.accent2 : L.accent;
        const tint = drop ? 1 : Math.min(1, e0 * 1.25);
        const col = drop ? GRAD(i) : mixRgb(L.ink, hitCol === L.accent2 ? L.accent2 : '#c9b8ff', tint);
        const shine = drop ? 0.35 + 0.65 * Math.pow(1 - clamp01((f - DROP) / 24), 2) : e0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ visibility: 'hidden', fontWeight: W_PEAK }}>{ch}</span>
            <span style={{
              position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', fontWeight: weight,
              color: outline ? 'transparent' : col,
              WebkitTextStroke: outline ? `2px ${alpha(drop ? L.accent : L.ink, 0.55)}` : undefined,
              textShadow: !outline && shine > 0.05
                ? `0 0 ${(18 * shine).toFixed(1)}px ${alpha(drop ? GRAD(i) : hitCol, 0.5 * shine)}, 0 0 ${(70 * shine).toFixed(1)}px ${alpha(drop ? GRAD(i) : hitCol, 0.35 * shine)}`
                : 'none',
            }}>
              {ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export const FontWeightPump: React.FC = () => {
  const frame = useCurrentFrame();
  const { env, beat } = pulse(frame, DECAY);
  const dEnv = frame >= DROP ? Math.pow(1 - clamp01((frame - DROP) / 16), 1.2) : 0;
  const down = beat >= 0 && DOWN.has(beat);
  const scaleX = 1 + 0.06 * (down ? env : 0) + 0.08 * dEnv; // Nhịp nhấn / drop căng ngang (transform không đổi dàn trang)
  const intro = ramp(frame, 0, 12, EASE.out);
  // Chữ vọng: fade-in và kéo giãn từ 64f; mỗi nhịp trễ 2f bị đẩy ra 26px; drop đẩy ra 60px rồi trả về vị trí
  const echoIn = ramp(frame, ECHO_IN, 10, EASE.snappy);
  const { env: eEnv } = pulse(frame - LAG, DECAY + 2);
  const eDrop = frame >= DROP + LAG ? Math.pow(1 - clamp01((frame - DROP - LAG) / 18), 1.6) : 0;
  const echoPush = mix(-40, 0, echoIn) + 26 * eEnv * echoIn + 60 * eDrop;
  const breathe = 0.5 + 0.5 * Math.sin(frame / 9);
  const glowA = 0.1 + 0.05 * breathe * (1 - clamp01(frame / 16)) + 0.3 * env * (down ? 1.3 : 1) + 0.4 * dEnv + (frame >= DROP ? 0.12 : 0);
  // Dải sáng ngang: lúc drop quét một lần từ trái sang phải
  const streak = ramp(frame, DROP, 16, EASE.out);
  const bar = frame >= BEATS[4] ? 2 : 1;

  const label: React.CSSProperties = { ...type(30, 600, { caps: true }), letterSpacing: '0.16em' };

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.5, y: 0.5 }} fill={{ x: 0.85, y: 0.15 }} intensity={0.7} />

      {/* Quầng sáng sau chữ: sáng tối theo nhịp, chỉ nằm sau tiêu đề */}
      <div style={{
        position: 'absolute', left: 260, right: 260, top: CY - 240, height: 480, borderRadius: '50%',
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(down || frame >= DROP ? L.accent2 : L.accent, Math.min(0.6, glowA))} 0%, ${alpha(L.accent, 0)} 100%)`,
        mixBlendMode: 'screen',
      }} />

      {/* Dòng mở đề */}
      <div style={{ position: 'absolute', left: 120, top: 92, display: 'flex', alignItems: 'center', gap: 14, opacity: intro }}>
        <BrandMark size={46} tone="dark" />
        {/* Wordmark viết toàn chữ thường, không dùng kiểu caps của dòng mở đề */}
        <span style={{ ...type(30, 700), fontFamily: BRAND.font, letterSpacing: '0.03em', color: L.ink }}>{BRAND.name}</span>
      </div>
      <div style={{ position: 'absolute', right: 120, top: 96, ...label, color: L.ink2, opacity: intro, fontVariantNumeric: 'tabular-nums' }}>
        128 BPM <span style={{ color: L.ink3, marginLeft: 18 }}>{`BAR ${bar} / 2`}</span>
      </div>

      {/* Dòng chữ vọng (viền rỗng): mỗi bên một dòng trên và dưới */}
      {[-1, 1].map((s) => (
        <div key={s} style={{
          position: 'absolute', left: 0, right: 0, top: CY - SIZE / 2 + s * (ECHO_DY + echoPush), display: 'flex', justifyContent: 'center',
          opacity: echoIn, transform: `scaleX(${(1 + (scaleX - 1) * 0.5).toFixed(4)})`,
        }}>
          <Row frame={frame} lag={LAG} outline opacity={0.75} />
        </div>
      ))}

      {/* Chữ chính */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: CY - SIZE / 2, display: 'flex', justifyContent: 'center',
        transform: `scaleX(${scaleX.toFixed(4)})`,
      }}>
        <Row frame={frame} />
      </div>

      {/* Dải sáng drop: một lần, quét ngang qua chữ chính */}
      {streak > 0 && streak < 1 && (
        <div style={{
          position: 'absolute', left: mix(-600, 1920, streak), top: CY - 4, width: 600, height: 6, borderRadius: 3,
          background: `linear-gradient(90deg, ${alpha('#ffffff', 0)} 0%, ${alpha('#ffffff', 0.9)} 70%, ${alpha('#ffffff', 0)} 100%)`,
          boxShadow: `0 0 30px ${alpha(L.accent2, 0.8)}`, opacity: 1 - streak * 0.6, mixBlendMode: 'screen',
        }} />
      )}

      {/* Phụ đề: sau drop nhô lên từng từ */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', ...type(40, 500), color: L.ink2 }}>
        <TextReveal text="Beat-synced cuts, right on the drop." by="word" variant="rise" start={DROP + 8} each={14} gap={2.5} />
      </div>

      {/* Step sequencer: 8 nhịp + drop */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 944, display: 'flex', justifyContent: 'center', gap: 16, opacity: intro }}>
        {[...BEATS, DROP].map((b, i) => {
          const isDrop = i === BEATS.length;
          const e = isDrop ? dEnv : envAt(frame, b, DECAY);
          const passed = frame >= b;
          const dn = DOWN.has(i) || isDrop;
          const col = dn ? L.accent2 : L.accent;
          return (
            <div key={i} style={{
              width: isDrop ? 132 : 54, height: 54, borderRadius: 12, position: 'relative', marginLeft: i === 4 || isDrop ? 22 : 0,
              background: alpha(L.ink, 0.05), boxShadow: `inset 0 0 0 1.5px ${alpha(dn ? L.accent2 : L.ink, dn ? 0.35 : 0.14)}`,
              transform: `scale(${(1 + 0.12 * e).toFixed(3)})`,
            }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 12, background: col,
                opacity: e > 0.02 ? Math.max(isDrop ? 0.9 : 0, 0.35 + 0.65 * e) : passed ? (isDrop ? 0.9 : 0.28) : 0,
                boxShadow: e > 0.02 ? `0 0 ${(30 * e).toFixed(1)}px ${alpha(col, 0.8)}` : 'none',
              }} />
              {isDrop && (
                <span style={{
                  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  ...type(22, 800, { caps: true }), letterSpacing: '0.2em', color: passed ? L.onAccent : L.ink3,
                }}>
                  Drop
                </span>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
