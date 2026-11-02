// axis-rescale-shock-v2 — trục bị vượt ngưỡng rồi đổi thang: đường gấp khúc leo lên bình thường, giá trị mới húc thủng mép trên biểu đồ xông vào vùng tiêu đề,
// dừng nửa nhịp, trục y đổi thang "ào" một cái (vạch cũ bay ra / vạch mới trượt vào / lưới dày lên / đường cũ bị ép dẹt thành đường chân trời), giá trị mới rơi về + bật nhãn giá trị thật.
//
// Thiết kế lại vòng hai (poster Thuỵ Sĩ sand · báo cáo render hàng tháng):
// - look = sand (giấy be + đen mực + đất nung). Không còn là "biểu đồ nhỏ trong thẻ", mà cả khung hình là một trang poster tài chính lưới Thuỵ Sĩ:
//   trên trái tiêu đề chữ đậm đen 120px "Monthly renders", trên phải KPI tổng năm cùng cỡ chữ, bên dưới là biểu đồ toàn khung (vùng vẽ 1540×540),
//   đường nền mực đen 3px + đường thước "trần" dày 3px + lưới đường tóc, diện tích lịch sử dùng đường gạch chéo 45° (cảm giác in ấn), tháng/vạch chia 32px.
// - Nhân vật chính là đoạn vượt ngưỡng màu đất nung: giá trị mới của Dec bật lên từ Nov, càng xông càng nhanh húc thủng đường thước trần (đường thước nứt ra ở điểm xuyên, hai mảnh vụn bắn bay),
//   một mạch xông vào số KPI ở trên phải (KPI bị đâm rung một cái), lơ lửng nửa nhịp kèm ánh sáng mềm — "không chứa nổi" được nghĩa đen hoá.
// - Đổi thang: trong 14f vạch cũ 25k–100k bay xuống ra ngoài, vạch mới 100k–400k trượt vào từ trên, lưới từ 4→8 đường mở ra từ trái,
//   đường gấp khúc cũ và diện tích gạch chéo bị ép dẹt thành đường chân trời; điểm vượt ngưỡng rơi về 340k, bật ra nhãn giá trị thật đất nung, KPI cuộn tới 833k.
// - Vòng brand: tiêu đề phụ đổi thành logo brand mẫu + wordmark, nội dung từ doanh thu tài chính đổi sang lượng render (giá trị và bố cục không đổi).
//
// Bảng thời gian (30fps, tổng 168f):
//   0–20    đường thước vẽ từ trái, tiêu đề nhô lên từng từ, vạch chia/tháng mờ vào (frame 1 đã có mặt giấy và điểm bắt đầu của đường thước)
//   14–56   đoạn lịch sử Jan→Nov ghi vào (42f, in-out bất đối xứng), đầu bút kèm chấm mực
//   50–62   cảnh báo: đường thước trần và vạch 100k chuyển đất nung, điểm Nov một vòng xung (chuẩn bị)
//   62–76   vượt ngưỡng 14f: càng xông càng nhanh (ease-in làm chủ) húc thủng đường thước (~69f xuyên: nứt + mảnh vụn + biểu đồ rung 10px) → xông vào KPI
//   76–94   lơ lửng 18f: đầu bút sáng + ánh sáng mềm, KPI bị đâm rồi giảm chấn về vị trí
//   94–108  đổi thang 14f (expo-out): vạch đổi, lưới dày, đường cũ ép dẹt, điểm cuối rơi về
//   106–126 dấu điểm cuối overshoot đặt chỗ + nhãn giá trị thật bật ra; KPI 493k → 833k
//   126–168 hold 42f: chỉ có đẩy máy rất chậm (1 → 1.018)
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, bezier, mix, ramp } from '../../_fixtures/Polish';
import { LOOKS, Stage, TextReveal, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const AXIS_RESCALE_SHOCK_V2_DURATION = 168;

const L = LOOKS.sand;
const ACC = L.accent; // đất nung: chỉ dành cho đoạn vượt ngưỡng / sự kiện
const INK = L.ink;

// Lưới bố cục
const M = 96;
const X0 = 268; // trái vùng vẽ
const X1 = 1800; // phải vùng vẽ (Dec)
const PW = X1 - X0;
const CEIL = 362; // đường thước trần
const BASE = 902; // đường nền
const PH = BASE - CEIL;
const SHOCK_TOP = CEIL - 226; // xông ra khỏi trần 226px, cắm vào dòng tiêu đề

const DATA = [22, 30, 26, 38, 35, 47, 44, 58, 55, 66, 72, 340];
const N = DATA.length;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DRAW0 = 14;
const DRAW1 = 56;
const WARN = 50;
const SHOCK0 = 62;
const SHOCK1 = 76;
const BEAT = 94;
const RESCALE1 = 108;
const MARK = 106;

// Xông lên đỉnh: khởi đầu chậm, càng xông càng nhanh, tới đỉnh vọt nhẹ
const easeShock = bezier(0.7, 0, 0.36, 1.06);

const xOf = (i: number) => X0 + (i / (N - 1)) * PW;

export const AxisRescaleShockV2: React.FC = () => {
  const frame = useCurrentFrame();

  const rescaleP = ramp(frame, BEAT, RESCALE1 - BEAT, EASE.snappy);
  const range = mix(100, 400, rescaleP);
  const yOf = (v: number) => BASE - (v / range) * PH;

  // Ghi đoạn lịch sử
  const drawT = ramp(frame, DRAW0, DRAW1 - DRAW0, EASE.swift) * (N - 2);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= Math.floor(drawT); i++) pts.push([xOf(i), yOf(DATA[i])]);
  if (drawT < N - 2 && drawT > Math.floor(drawT)) {
    const i = Math.floor(drawT);
    const f = drawT - i;
    pts.push([mix(xOf(i), xOf(i + 1), f), mix(yOf(DATA[i]), yOf(DATA[i + 1]), f)]);
  }
  const lineD = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

  // Đoạn vượt ngưỡng
  const shockT = ramp(frame, SHOCK0, SHOCK1 - SHOCK0, easeShock);
  const nx = xOf(N - 2);
  const ny = yOf(DATA[N - 2]);
  const topY = mix(SHOCK_TOP, yOf(DATA[N - 1]), rescaleP);
  const hx = mix(nx, X1, Math.min(1, shockT));
  const hy = mix(ny, topY, shockT);
  const shockOn = frame >= SHOCK0;

  // Diện tích (gồm đoạn vượt ngưỡng)
  const all: Array<[number, number]> = shockOn ? [...pts, [hx, hy]] : pts;
  const areaD = all.length > 1
    ? `M${all[0][0]},${BASE} ` + all.map(([x, y]) => `L${x.toFixed(2)},${y.toFixed(2)}`).join(' ') + ` L${all[all.length - 1][0].toFixed(2)},${BASE} Z`
    : '';

  // Xuyên qua trần: giao điểm của đoạn thẳng với y=CEIL
  const crossX = nx + ((ny - CEIL) / (ny - SHOCK_TOP)) * (X1 - nx);
  const pierced = shockOn && hy <= CEIL + 0.5 && rescaleP < 0.02;
  // Frame xuyên (tính một lần): frame mà shockT làm hy qua CEIL
  let PIERCE = SHOCK1;
  for (let f = SHOCK0; f <= SHOCK1; f += 0.25) {
    if (mix(ny, SHOCK_TOP, ramp(f, SHOCK0, SHOCK1 - SHOCK0, easeShock)) <= CEIL) { PIERCE = f; break; }
  }
  const sinceP = frame - PIERCE;
  const crack = sinceP >= 0 ? ramp(frame, PIERCE, 8, EASE.snappy) * (1 - ramp(frame, BEAT, 14, EASE.smooth)) : 0;

  // Biểu đồ rung: sin giảm chấn, 12f từ frame xuyên
  const kick = sinceP >= 0 && sinceP < 14 ? 10 * Math.exp(-sinceP / 3.4) * Math.sin(sinceP * 1.8) : 0;
  // KPI bị đâm: khi xông tới đỉnh (SHOCK1) rung lên trên một cái
  const sinceTop = frame - (SHOCK1 - 2);
  const kpiKick = sinceTop >= 0 && sinceTop < 16 ? -14 * Math.exp(-sinceTop / 3.8) * Math.cos(sinceTop * 1.5) : 0;

  const warn = ramp(frame, WARN, 10, EASE.out) * (1 - ramp(frame, BEAT, 12, EASE.out));
  const hang = shockOn ? ramp(frame, SHOCK1 - 4, 8, EASE.out) * (1 - ramp(frame, BEAT, 14, EASE.out)) : 0;
  const shockW = mix(12, 7, ramp(frame, BEAT, 16, EASE.out));

  const markS = ramp(frame, MARK, 12, EASE.overshoot);
  const ripple = ramp(frame, MARK + 2, 20, EASE.out);
  const valS = ramp(frame, MARK + 4, 14, EASE.overshoot);
  const totalP = ramp(frame, MARK + 2, 20, EASE.snappy);

  const rule = (d: number) => ramp(frame, d, 20, EASE.snappy);
  const cam = mix(1, 1.018, ramp(frame, 0, AXIS_RESCALE_SHOCK_V2_DURATION, EASE.smooth));

  const OLD = ['25k', '50k', '75k', '100k'];
  const NEW = ['100k', '200k', '300k', '400k'];
  const tickY = (i: number) => BASE - ((i + 1) / 4) * PH;

  // Mảnh vụn (hai đoạn tàn của đường thước bắn bay từ điểm xuyên)
  const shard = (k: number) => {
    if (sinceP < 0 || sinceP > 32) return null;
    const t = sinceP / 32;
    const dir = k % 2 === 0 ? -1 : 1;
    const sp = [1, 0.75, 0.55][k];
    const x = crossX + dir * (18 + 190 * sp * EASE.out(t));
    const y = CEIL - (170 - k * 40) * EASE.out(t) + 300 * t * t;
    const w = [40, 30, 18][k];
    return (
      <rect key={k} x={x - w / 2} y={y - 2} width={w} height={4} fill={ACC} opacity={1 - EASE.exit(t)}
        transform={`rotate(${dir * (240 - k * 50) * t} ${x} ${y})`} />
    );
  };

  return (
    <AbsoluteFill style={{ background: L.bg[1], overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.3, y: 0.0 }} fill={{ x: 0.95, y: 0.95 }} />

      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: '60% 45%' }}>
        {/* Dòng tiêu đề */}
        <div style={{ position: 'absolute', left: M, top: 92, display: 'flex', alignItems: 'center', gap: 12, ...type(32, 650, { caps: true }), color: L.ink2, opacity: ramp(frame, 0, 12, EASE.out) }}>
          <BrandMark size={38} tone="light" style={{ marginTop: -2 }} />
          <span style={{ fontFamily: BRAND.font, fontWeight: 700, textTransform: 'none', letterSpacing: '0.03em', color: INK }}>{BRAND.name}</span>
          <span><span style={{ color: L.ink3 }}>·</span> Renders <span style={{ color: L.ink3 }}>· FY2026</span></span>
        </div>
        <div style={{ position: 'absolute', left: M - 6, top: 140, ...type(124, 850), color: INK }}>
          <TextReveal text="Monthly renders" by="word" variant="rise" start={2} each={18} gap={5} />
        </div>

        {/* KPI trên phải: đoạn vượt ngưỡng sẽ xông vào đây */}
        <div style={{ position: 'absolute', right: 1920 - 1824, top: 92, textAlign: 'right', opacity: ramp(frame, 6, 14, EASE.out) }}>
          <div style={{ ...type(32, 650, { caps: true }), color: totalP > 0.5 ? ACC : L.ink2 }}>FY total</div>
        </div>
        <div style={{
          position: 'absolute', right: 1920 - 1824, top: 140, ...type(124, 850), textAlign: 'right',
          color: totalP > 0.5 ? ACC : INK, transform: `translateY(${kpiKick.toFixed(2)}px)`, opacity: ramp(frame, 8, 14, EASE.out),
        }}>
          {Math.round(mix(493, 833, totalP))}k
        </div>

        {/* Nhóm biểu đồ (rung chỉ tác dụng ở đây) */}
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${kick.toFixed(2)}px)` }}>
          {/* Vạch chia */}
          <div style={{ position: 'absolute', left: M, top: BASE - 48, width: 200, ...type(32, 500), color: L.ink2, opacity: rule(4) }}>0</div>
          {OLD.map((v, i) => {
            const sw = ramp(frame, BEAT + (3 - i) * 2, 12, EASE.snappy);
            const top = i === 3;
            return (
              <div key={i} style={{ position: 'absolute', left: M, top: tickY(i) - 48, width: 200, height: 40, opacity: rule(4 + i * 2) }}>
                <div style={{
                  position: 'absolute', inset: 0, ...type(32, top ? mix(500, 750, warn) : 500),
                  color: top && warn > 0.02 ? ACC : L.ink2, opacity: 1 - sw, transform: `translateY(${(sw * 46).toFixed(2)}px)`,
                  filter: sw > 0.02 && sw < 0.98 ? `blur(${(Math.sin(Math.PI * sw) * 3).toFixed(2)}px)` : undefined,
                }}>{v}</div>
                <div style={{
                  position: 'absolute', inset: 0, ...type(32, 500), color: L.ink2,
                  opacity: sw, transform: `translateY(${((sw - 1) * 46).toFixed(2)}px)`,
                  filter: sw > 0.02 && sw < 0.98 ? `blur(${(Math.sin(Math.PI * sw) * 3).toFixed(2)}px)` : undefined,
                }}>{NEW[i]}</div>
              </div>
            );
          })}

          {/* Tháng */}
          {MONTHS.map((m, i) => (
            <div key={m} style={{
              position: 'absolute', left: xOf(i) - 50, top: BASE + 22, width: 100, textAlign: 'center',
              ...type(32, i === N - 1 && shockOn ? 750 : 500), color: i === N - 1 && shockOn ? ACC : L.ink2,
              opacity: ramp(frame, 6 + i, 12, EASE.out),
            }}>{m}</div>
          ))}

          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <defs>
              <pattern id="arsHatch" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1={0} y1={0} x2={0} y2={12} stroke={INK} strokeOpacity={0.16} strokeWidth={2} />
              </pattern>
              <filter id="arsGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="10" />
              </filter>
            </defs>

            {/* Lưới: cơ bản 3 đường + đổi thang dày thêm 4 đường */}
            {[0, 1, 2].map((i) => (
              <line key={`g${i}`} x1={M} x2={mix(M, 1824, rule(2 + i * 2))} y1={tickY(i)} y2={tickY(i)} stroke={INK} strokeOpacity={0.14} strokeWidth={1.5} />
            ))}
            {[0, 1, 2, 3].map((k) => {
              const d = ramp(frame, BEAT + 1 + k * 2, 12, EASE.snappy);
              const y = BASE - ((2 * k + 1) / 8) * PH;
              return d > 0 ? <line key={`d${k}`} x1={M} x2={mix(M, 1824, d)} y1={y} y2={y} stroke={INK} strokeOpacity={0.08} strokeWidth={1.5} strokeDasharray="2 8" /> : null;
            })}

            {/* Diện tích: gạch chéo 45° */}
            {areaD && <path d={areaD} fill="url(#arsHatch)" />}

            {/* Đường nền */}
            <line x1={M} x2={mix(M, 1824, rule(0))} y1={BASE} y2={BASE} stroke={INK} strokeWidth={3} />

            {/* Đường thước trần: cảnh báo chuyển đất nung, nứt ra ở chỗ bị xuyên */}
            {(() => {
              const c = warn > 0.02 ? ACC : INK;
              const xr = mix(M, 1824, rule(2));
              const gap = 26 * crack;
              const op = 0.85 + 0.15 * warn;
              if (crack <= 0.001) return <line x1={M} x2={xr} y1={CEIL} y2={CEIL} stroke={c} strokeOpacity={op} strokeWidth={3} />;
              return (
                <>
                  <line x1={M} x2={crossX - gap} y1={CEIL} y2={CEIL} stroke={c} strokeOpacity={op} strokeWidth={3} />
                  <line x1={crossX + gap} x2={xr} y1={CEIL} y2={CEIL} stroke={c} strokeOpacity={op} strokeWidth={3} />
                </>
              );
            })()}
            {shard(0)}
            {shard(1)}
            {shard(2)}

            {/* Đường gấp khúc lịch sử */}
            {lineD && <path d={lineD} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />}
            {/* Điểm dữ liệu đoạn lịch sử */}
            {pts.map(([x, y], i) => (i < pts.length - (drawT < N - 2 ? 1 : 0) ? <circle key={i} cx={x} cy={y} r={6} fill={L.bg[0]} stroke={INK} strokeWidth={3.5} /> : null))}
            {/* Đầu bút ghi */}
            {frame >= DRAW0 && frame < DRAW1 + 1 && pts.length > 0 && (
              <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={9} fill={INK} />
            )}
            {/* Xung cảnh báo: điểm Nov */}
            {frame >= WARN && frame < SHOCK0 + 6 && (() => {
              const t = ramp(frame, WARN, 16, EASE.out);
              return <circle cx={nx} cy={ny} r={mix(10, 46, t)} fill="none" stroke={ACC} strokeWidth={3} opacity={0.7 * (1 - t)} />;
            })()}

            {/* Đoạn vượt ngưỡng */}
            {shockOn && (
              <>
                {hang > 0.01 && <line x1={nx} y1={ny} x2={hx} y2={hy} stroke={ACC} strokeWidth={shockW + 16} strokeLinecap="round" opacity={0.35 * hang} filter="url(#arsGlow)" />}
                <line x1={nx} y1={ny} x2={hx} y2={hy} stroke={ACC} strokeWidth={shockW} strokeLinecap="round" />
                {markS <= 0 && <circle cx={hx} cy={hy} r={12} fill={L.bg[0]} stroke={ACC} strokeWidth={5} />}
              </>
            )}
            {pierced && sinceP < 10 && (
              <circle cx={crossX} cy={CEIL} r={mix(8, 70, ramp(frame, PIERCE, 10, EASE.out))} fill="none" stroke={ACC} strokeWidth={2.5}
                opacity={0.8 * (1 - ramp(frame, PIERCE, 10, EASE.out))} />
            )}

            {/* Dấu điểm cuối */}
            {markS > 0 && (
              <>
                {ripple < 1 && <circle cx={hx} cy={hy} r={mix(16, 64, ripple)} fill="none" stroke={ACC} strokeWidth={3} opacity={0.6 * (1 - ripple)} />}
                <circle cx={hx} cy={hy} r={15 * markS} fill={ACC} stroke={L.bg[0]} strokeWidth={5 * markS} />
              </>
            )}
          </svg>

          {/* Nhãn giá trị thật */}
          {valS > 0 && (
            <div style={{
              position: 'absolute', left: hx - 40 - 330, top: hy - 70, width: 330, height: 140,
              transform: `scale(${valS.toFixed(4)})`, transformOrigin: '100% 50%', opacity: Math.min(1, valS * 1.6),
            }}>
              <div style={{
                position: 'absolute', inset: 0, background: ACC, borderRadius: 6, color: L.onAccent,
                display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 30,
                boxShadow: `0 18px 40px -12px ${alpha(L.shadow, 0.45)}`,
              }}>
                <div style={{ ...type(76, 850) }}>340k</div>
                <div style={{ ...type(32, 600), opacity: 0.9 * ramp(frame, MARK + 10, 10, EASE.out), marginTop: 4 }}>▲ 372% vs Nov</div>
              </div>
              <div style={{ position: 'absolute', right: -10, top: 60, width: 20, height: 20, background: ACC, transform: 'rotate(45deg)' }} />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
