// sakuga-timing-shift — một nhịp ba rồi một nhịp một (vẽ hoạt hình theo nhịp, chuyển đổi)
//
// Thiết kế lại lần 2 (giấy vẽ của hoạt hoạ viên · thẻ celluloid):
// - look = paper (giấy trắng ấm · mực · đỏ son). Cả khung hình là một tờ giấy vẽ hoạt hình: lỗ định vị (peg holes) ở trên, khung an toàn/dấu thập (field guide)
//   bút chì xanh nhạt làm kết cấu; phía dưới là một hàng “bảng thời gian quay” (timesheet) thật — khi một nhịp ba chỉ cứ 3 ô mới ghi
//   số bản vẽ gốc ①④⑦…, ô giữa vẽ vạch đứng (vạch đứng trong bảng thời gian = dùng lại bản trước), khi một nhịp một ô nào cũng có số. Khán giả trực tiếp “thấy” mỗi giây vẽ mấy bản.
// - Nhân vật chính là một thẻ sản phẩm brand mẫu kiểu celluloid: viền mực 5px, phẳng màu giấy, bóng đổ celluloid cạnh cứng không blur,
//   trong thẻ là “30fps” cỡ 150px + “every frame, crafted” — chuyển động bản thân chính là cú nước rút “vẽ từng frame”, hô ứng với 30 bản/giây của một nhịp một.
// - Thủ pháp: 0–48f frame điều khiển q = floor(f/3)·3, 16 bản vẽ gốc dịch ngang kiểu lật sách (mỗi bước 65px), mỗi bản một tư thế khác nhau (góc lắc ±5°,
//   nén/giãn xen kẽ, nhảy nhỏ một cao một thấp); 48f một nhịp một + hai frame “frame xung kích” (khung hình đảo thành nền mực, đường tập trung nổ ra = dấu hiệu cao trào của vẽ hoạt hình kiểu Nhật),
//   50–68f mượt từng frame nước rút quay lại giữa khung (out-poly(4)), phía sau kéo vệt tốc độ ngang sinh theo tốc độ, overshoot 40px rồi nảy lại vào vị trí.
//
// Bảng thời gian (30fps, tổng 150f):
//   0–48    một nhịp ba: 16 bản vẽ gốc, nhãn góc “ON 3s”, bảng thời gian cứ 3 ô một số
//   48–49   frame xung kích (xung kích toàn khung hình duy nhất của cả video); nhãn góc chuyển “ON 1s” và pop 1.25×
//   50–68   nước rút: out-poly(4) tốc độ đầu cao, scaleX kéo theo tốc độ tới ≈1.3, vệt tốc độ co giãn theo tốc độ
//   68–74   overshoot nảy lại vào vị trí; 74–80 nén khi chạm đất 0.9/1.08 → 1
//   80–150  hold: camera đẩy vào cực chậm 2% (ease-out), nhãn góc đường nét sôi đóng băng ở 108f
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, SERIF, Stage, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const SAKUGA_TIMING_SHIFT_DURATION = 150; // một nhịp ba 48f + nước rút vào vị trí 32f + hold 70f

const L = LOOKS.paper;
const PENCIL = '#4f78b8'; // bút chì xanh nhạt (màu đường dựng hình trên giấy hoạt hình)

const W = 1920;
const CARD_W = 600;
const CARD_H = 360;
const CARD_Y = 330;
const X_LEFT = 140;
const X_RIGHT = 1180;
const X_CENTER = (W - CARD_W) / 2; // 660
const OVERSHOOT = 40;

const SWITCH = 48;
const ARRIVE = 68;
const SETTLE = 74;
const BOIL_FREEZE = 108;

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Đoạn một: một nhịp ba — vị trí tuyến tính (bước đều cơ học mang nghĩa “lật sách”), chỉ lấy giá trị trên q
const pos1 = (t: number) => interpolate(t, [0, SWITCH - 3], [X_LEFT, X_RIGHT], C);
// Đoạn hai: một nhịp một — out-poly(4) nước rút tới điểm overshoot → nảy lại
const pos2 = (t: number) =>
  t < ARRIVE
    ? interpolate(t, [SWITCH, ARRIVE], [X_RIGHT, X_CENTER - OVERSHOOT], { ...C, easing: Easing.out(Easing.poly(4)) })
    : interpolate(t, [ARRIVE, SETTLE], [X_CENTER - OVERSHOOT, X_CENTER], { ...C, easing: Easing.inOut(Easing.cubic) });

const h = (n: number) => {
  const s = Math.sin(n * 127.3) * 43758.5453;
  return s - Math.floor(s);
};

// Bảng thời gian quay
const STRIP_N = 30;
const CELL = 44;
const CELL_GAP = 6;
const STRIP_W = STRIP_N * CELL + (STRIP_N - 1) * CELL_GAP; // 1494
const STRIP_X = (W - STRIP_W) / 2;
const STRIP_Y = 826;

// Thẻ celluloid
const CelCard: React.FC = () => (
  <div style={{
    width: CARD_W, height: CARD_H, borderRadius: 30, background: L.surface, border: `5px solid ${L.ink}`,
    boxSizing: 'border-box', padding: '30px 40px', position: 'relative', overflow: 'hidden',
  }}>
    {/* “Màu bóng” của celluloid: một mảng tối cạnh cứng ở phía dưới bên phải */}
    <div style={{ position: 'absolute', right: -60, bottom: -80, width: 360, height: 220, borderRadius: '50%', background: alpha(L.ink, 0.045) }} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <BrandMark size={38} tone="light" frameColor={L.ink} />
      <div style={{ ...type(32, 800), fontFamily: BRAND.font, color: L.ink, letterSpacing: '0.01em' }}>{BRAND.name}</div>
      <div style={{ marginLeft: 'auto', ...type(22, 600, { mono: true }), color: L.ink2 }}>render 2048</div>
    </div>
    <div style={{ ...type(160, 900), color: L.ink, marginTop: 22, letterSpacing: '-0.05em', lineHeight: 0.9 }}>
      30<span style={{ color: L.accent, fontSize: 120, marginLeft: 6 }}>fps</span>
    </div>
    <div style={{ ...type(38, 600), color: L.ink2, marginTop: 18 }}>every frame, crafted</div>
  </div>
);

export const SakugaTimingShift: React.FC = () => {
  const f = useCurrentFrame();
  const onThrees = f < SWITCH;
  const impact = f >= SWITCH && f <= SWITCH + 1;

  // ---- Thẻ ----
  const q = Math.floor(f / 3) * 3;
  const drawing = q / 3; // bản vẽ gốc thứ mấy
  const x = onThrees ? pos1(q) : pos2(f);
  // Tư thế một nhịp ba (đóng băng theo q): góc lắc + nén/giãn xen kẽ + một cao một thấp
  const rot = onThrees
    ? Math.sin(q * 0.7) * 5
    : interpolate(f, [SWITCH, SWITCH + 8], [-4, 0], { ...C, easing: Easing.out(Easing.cubic) });
  const hop = onThrees ? (drawing % 2 === 0 ? -18 : -2) : 0;
  const poseSX = onThrees ? (drawing % 2 === 0 ? 0.97 : 1.035) : 1;
  const poseSY = onThrees ? (drawing % 2 === 0 ? 1.035 : 0.97) : 1;

  // Tốc độ nước rút → giãn chuyển động + vệt tốc độ
  const v = onThrees ? 0 : Math.abs(pos2(f) - pos2(f - 1));
  const sFac = Math.min(v / 60, 1);
  const stretchX = 1 + 0.3 * sFac;
  const stretchY = 1 - 0.1 * sFac;
  // Nén khi chạm đất
  const sqX = interpolate(f, [SETTLE - 2, SETTLE + 1, SETTLE + 6], [1, 0.92, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const sqY = interpolate(f, [SETTLE - 2, SETTLE + 1, SETTLE + 6], [1, 1.07, 1], { ...C, easing: Easing.out(Easing.cubic) });
  // Bóng đổ cạnh cứng: một nhịp ba thay đổi theo độ cao nhảy, khi nước rút kéo ra xa
  const shOff = onThrees ? (hop < -5 ? 18 : 10) : 10 + 10 * sFac;

  // ---- Nhãn góc sôi (cứ 4 frame đổi một bản, đóng băng ở 108f) ----
  const qb = Math.min(Math.floor(f / 4) * 4, BOIL_FREEZE);
  const bx = (h(qb + 1) - 0.5) * 5;
  const by = (h(qb + 2) - 0.5) * 5;
  const brot = (h(qb + 3) - 0.5) * 2;
  const ul = [0, 1, 2, 3].map((i) => (h(qb * 3 + i * 7 + 11) - 0.5) * 8);
  const pop = interpolate(f, [SWITCH, SWITCH + 3, SWITCH + 10], [1, 1.25, 1], { ...C, easing: Easing.out(Easing.cubic) });

  // Vào: nhãn góc / bảng thời gian nổi lên (frame 0 đã có giấy và thẻ, không trống)
  const labelIn = ramp(f, 0, 14, EASE.out);
  const stripIn = ramp(f, 4, 16, EASE.out);
  // Đoạn hold đẩy vào cực chậm
  const cam = mix(1, 1.02, ramp(f, SETTLE, 150 - SETTLE, EASE.out));

  // Đầu phát bảng thời gian: một giây một vòng; đoạn hold 110f dừng ở ô hiện tại
  const head = Math.min(f, 110) % STRIP_N;

  // Vệt tốc độ (đoạn nước rút): phía sau thẻ (bên phải) 9 vạch mực hình nón ngang, độ dài ∝ tốc độ, vị trí y giả ngẫu nhiên theo từng frame
  const speedLines = !onThrees && !impact && sFac > 0.08
    ? Array.from({ length: 9 }, (_, i) => {
        const yy = CARD_Y + 20 + h(i * 7.3 + f * 0.37) * (CARD_H - 40);
        const len = (160 + h(i * 3.1 + f) * 260) * sFac;
        const x0 = x + CARD_W * stretchX * 0.8 + h(i * 5.7 + f * 1.3) * 80;
        const th = 3 + h(i * 2.9) * 6;
        return { yy, len, x0, th };
      })
    : [];

  // Frame xung kích: đường tập trung (hình nêm toả ra lấy tâm thẻ làm tiêu điểm)
  const cx = x + CARD_W / 2;
  const cy = CARD_Y + CARD_H / 2;
  const focusLines = impact
    ? Array.from({ length: 64 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2 + h(i + f) * 0.05;
        const r0 = 300 + h(i * 1.7 + f) * 220;
        const r1 = 1500;
        const wd = 0.012 + h(i * 4.1) * 0.02;
        const p = (r: number, aa: number) => `${(cx + Math.cos(aa) * r).toFixed(1)},${(cy + Math.sin(aa) * r).toFixed(1)}`;
        return `M${p(r0, a)} L${p(r1, a - wd)} L${p(r1, a + wd)} Z`;
      }).join(' ')
    : '';

  const inkBg = impact; // frame xung kích: khung hình đảo thành nền mực
  const lineColor = inkBg ? L.bg[0] : L.ink;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: FONT.sans, background: L.bg[1] }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam.toFixed(5)})`, transformOrigin: '50% 46%' }}>
        <Stage look={L} keyLight={{ x: 0.45, y: 0.2 }} fill={null} grain={0.06}>
          {/* Giấy hoạt hình: lỗ định vị */}
          {[-1, 0, 1].map((k) => (
            <div key={k} style={{
              position: 'absolute', top: 34, left: 960 + k * 330 - (k === 0 ? 50 : 17), width: k === 0 ? 100 : 34, height: 34, borderRadius: 17,
              background: alpha(L.shadow, 0.13), boxShadow: `inset 0 3px 5px ${alpha(L.shadow, 0.22)}`,
            }} />
          ))}
          {/* Field guide bút chì xanh nhạt: khung an toàn + dấu thập + vạch chia */}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <g stroke={alpha(PENCIL, 0.22)} strokeWidth={1.5} fill="none">
              <rect x={110} y={110} width={1700} height={860} rx={4} />
              <rect x={260} y={190} width={1400} height={700} strokeDasharray="10 8" />
              <line x1={940} x2={980} y1={540} y2={540} />
              <line x1={960} x2={960} y1={520} y2={560} />
              {Array.from({ length: 17 }, (_, i) => <line key={i} x1={110 + i * 106.25} x2={110 + i * 106.25} y1={110} y2={124} />)}
            </g>
            <text x={1800} y={100} textAnchor="end" fill={alpha(PENCIL, 0.45)} fontSize={22} fontFamily={FONT.mono}>12 FLD</text>
          </svg>
        </Stage>

        {/* Frame xung kích: nền mực + đường tập trung */}
        {inkBg && (
          <AbsoluteFill style={{ background: L.ink }}>
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
              <path d={focusLines} fill={L.bg[0]} opacity={0.9} />
            </svg>
          </AbsoluteFill>
        )}

        {/* Khe vào vị trí ở giữa: khung nét đứt bút chì (“điểm rơi” do hoạ sĩ gốc đánh dấu) */}
        {!inkBg && (
          <div style={{
            position: 'absolute', left: X_CENTER - 10, top: CARD_Y - 10, width: CARD_W + 20, height: CARD_H + 20, borderRadius: 36,
            border: `2px dashed ${alpha(PENCIL, 0.4)}`, boxSizing: 'border-box',
          }} />
        )}

        {/* Vệt tốc độ */}
        {speedLines.length > 0 && (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {speedLines.map((s, i) => (
              <path key={i} d={`M${s.x0} ${s.yy - s.th / 2} L${s.x0 + s.len} ${s.yy} L${s.x0} ${s.yy + s.th / 2} Z`} fill={L.ink} opacity={0.85} />
            ))}
          </svg>
        )}

        {/* Thẻ chính: bóng đổ celluloid cạnh cứng + thân thẻ */}
        <div style={{
          position: 'absolute', left: 0, top: CARD_Y,
          transform: `translate(${x}px, ${hop}px) rotate(${rot}deg) scaleX(${stretchX * sqX * poseSX}) scaleY(${stretchY * sqY * poseSY})`,
          transformOrigin: '50% 100%',
        }}>
          <div style={{
            position: 'absolute', left: shOff, top: shOff + (onThrees ? -hop * 0.6 : 0), width: CARD_W, height: CARD_H, borderRadius: 30,
            background: inkBg ? L.accent : L.ink, opacity: inkBg ? 1 : 0.92,
          }} />
          <div style={{ position: 'relative' }}><CelCard /></div>
        </div>

        {/* Nhãn góc: ON 3s / ON 1s (sôi vẽ tay) */}
        <div style={{ position: 'absolute', left: 150, top: 120, opacity: labelIn, transform: `translateY(${mix(16, 0, labelIn)}px)` }}>
          <div style={{ transform: `translate(${bx}px, ${by}px) rotate(${brot}deg) scale(${pop})`, transformOrigin: '0% 60%', display: 'inline-block' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
              <div style={{ ...type(112, 900), fontStyle: 'italic', color: lineColor, letterSpacing: '-0.04em' }}>
                ON <span style={{ color: onThrees ? lineColor : L.accent }}>{onThrees ? '3s' : '1s'}</span>
              </div>
              <div style={{ ...type(40, 700, { serif: true }), fontFamily: `${SERIF}`, color: L.accent }}>
                {onThrees ? 'nhịp 3' : 'nhịp 1'}
              </div>
            </div>
            <svg width={300} height={24} style={{ display: 'block', marginTop: 2, overflow: 'visible' }}>
              <path d={`M 4 ${12 + ul[0]} Q 90 ${8 + ul[1]} 170 ${13 + ul[2]} T 296 ${10 + ul[3]}`} fill="none"
                stroke={onThrees ? lineColor : L.accent} strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ ...type(36, 500), color: inkBg ? L.bg[2] : L.ink2, marginTop: 10 }}>
            {onThrees ? '10 drawings per second' : '30 drawings per second'}
          </div>
        </div>

        {/* Phía trên phải: tiêu đề bảng thời gian (chữ kết cấu) */}
        <div style={{ position: 'absolute', right: 150, top: 146, textAlign: 'right', opacity: labelIn }}>
          <div style={{ ...type(26, 600, { mono: true }), color: inkBg ? L.bg[2] : L.ink3, letterSpacing: '0.12em' }}>SC 012 · CUT 04</div>
          <div style={{ ...type(26, 600, { mono: true }), color: inkBg ? L.bg[2] : L.ink3, letterSpacing: '0.12em', marginTop: 8 }}>
            {onThrees ? `A${String(drawing + 1).padStart(2, '0')} · 16 dwg` : `B${String(Math.min(f - SWITCH, SETTLE - SWITCH) + 1).padStart(2, '0')} · ${SETTLE - SWITCH + 1} dwg`}
          </div>
        </div>

        {/* Bảng thời gian: 30 ô = 1 giây. Một nhịp ba: cứ 3 ô một số bản vẽ gốc, ô giữa vẽ vạch đứng (= dùng lại); một nhịp một: ô nào cũng có số */}
        {!inkBg && (
          <div style={{ position: 'absolute', left: STRIP_X, top: STRIP_Y, opacity: stripIn, transform: `translateY(${mix(14, 0, stripIn)}px)` }}>
            <div style={{ position: 'absolute', left: -6, top: -6, width: STRIP_W + 12, height: 76, borderRadius: 8, border: `1.5px solid ${alpha(L.ink, 0.25)}` }} />
            {Array.from({ length: STRIP_N }).map((_, i) => {
              const key = onThrees ? i % 3 === 0 : true;
              const isHead = i === head;
              const num = onThrees ? i / 3 + 1 : i + 1;
              return (
                <div key={i} style={{
                  position: 'absolute', left: i * (CELL + CELL_GAP), top: 0, width: CELL, height: 64, borderRadius: 4,
                  background: isHead ? alpha(L.accent, 0.14) : 'transparent',
                  boxShadow: isHead ? `inset 0 0 0 2.5px ${L.accent}` : `inset 0 0 0 1px ${alpha(L.ink, 0.1)}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {key ? (
                    <div style={{
                      width: 34, height: 34, borderRadius: 17, border: `2.5px solid ${onThrees ? L.ink : L.accent}`, boxSizing: 'border-box',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      ...type(17, 700, { mono: true }), color: onThrees ? L.ink : L.accent,
                    }}>{num}</div>
                  ) : (
                    <div style={{ width: 3, height: 44, borderRadius: 2, background: alpha(L.ink, 0.45) }} />
                  )}
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: 0, top: 92, width: STRIP_W, display: 'flex', justifyContent: 'space-between', ...type(32, 500), color: L.ink3 }}>
              <span>Exposure sheet</span>
              <span style={{ fontFamily: FONT.mono, fontSize: 28 }}>1 sec · 30 frames</span>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
