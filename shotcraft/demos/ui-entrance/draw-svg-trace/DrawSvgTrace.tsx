// draw-svg-trace — viền mọc khoanh vùng (thiết kế lại lần hai · phong cách biên tập giấy mực)
// Thủ pháp không đổi: một đường mực có đầu bút chạy một vòng dọc đường viền phần tử "vẽ" nó ra → khoảnh khắc khép lại đậm lên và dày lên (trên nền trắng không dùng phát sáng) →
// viền trao lại cho viền của chính phần tử, nội dung lên mực → cùng một bộ cách làm phiên bản ngắn vẽ một nét gạch chân cho từ trọng tâm.
//
// Quyết định thiết kế
// - look = paper (giấy trắng ấm · mực · đỏ son). Chủ thể phóng to lên 1120×660 (58% bề rộng khung), nội dung là một thẻ báo cáo render brand mẫu cấp ấn phẩm:
//   eyebrow mono, tiêu đề lớn hai đoạn "Cuts on the beat / 100%" (100% dùng chữ đậm 188px, là từ trọng tâm của cả cảnh quay), mô tả 32px,
//   bên phải 12 cột năng lượng theo từng cảnh quay (ba cột cuối đỏ son), dòng ký tên (biểu tượng brand mẫu + chữ thương hiệu).
// - Mở đầu đã có thứ gì đó: nền chấm giấy vẽ + bốn góc mọc ra dấu cắt trước (đường căn lề in ấn) — người xem biết trước "ở đây sắp vẽ một thứ", rồi bút mới chạy một vòng theo đường viền.
// - Đầu bút: đường chính 6px mực + ba đoạn dash ngắn mảnh dần + mũi bút đặc (định vị chính xác theo độ dài cung hình chữ nhật bo góc, có bóng đổ);
//   tốc độ vẽ viền in-out (hạ bút, nhấc bút có hơi thở), mũi bút tự giảm tốc ở bốn góc bo (tham số hóa theo độ dài cung không tự giảm tốc, dựa vào đường cong in-out tổng thể).
// - Khép lại: 2f xung lên đen thuần + dày lên 6→11px, 6f hạ xuống; dấu cắt đồng thời "bật" ra ngoài một cái rồi rút khỏi cảnh.
// - Lên mực: nội dung từ trên xuống so le 3f từ mờ thành rõ + nổi lên; cột mọc từ đường nền (so le 1.5f, ba cột cuối ở cuối cùng, đỏ son); thẻ nhô lên từ sát đất (bóng mọc ra).
// - Cách dùng thứ hai: 100% có một nét gạch chân bút dạ đỏ son vẽ tay (đường dẫn hơi cong, 18f out-cubic, đầu bút đi theo), vẽ xong ở lại.
//
// Bảng thời gian (30fps, tổng 132f)
//   0–12    dấu cắt mọc từ bốn góc (snappy, so le 2f)
//   10–50   vẽ viền đường bao 40f (in-out cubic), đầu bút nhìn thấy
//   50–58   chớp khép lại: 50–52 xung đen dày lên, 52–58 hạ xuống; dấu cắt bật ra ngoài mờ đi
//   50–74   lên mực: đáy thẻ + nội dung từng khối (so le 3f), biểu đồ cột mọc, thẻ nhô lên
//   56–66   viền mờ đi → viền chân tóc của chính thẻ mờ hiện
//   74–92   gạch chân 100% 18f
//   92–132  hold 40f: đẩy lại gần cực chậm 0.9%
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { EASE, FONT, ramp, softShadow } from '../../_fixtures/Polish';
import { LOOKS, Stage, alpha, type } from '../../_fixtures/Look';
import { BRAND, BrandMark } from '../../_fixtures/Brand';

export const DRAW_SVG_TRACE_DURATION = 132;

const L = LOOKS.paper;
const CW = 1120;
const CH = 660;
const CX = (1920 - CW) / 2; // 400
const CY = (1080 - CH) / 2; // 210
const RX = 28; // khớp với góc bo của thẻ (trao lại không lệch hình)
const PEN = 0.04; // độ dài dash của đầu bút (tỉ lệ so với cả vòng)
const INK = L.ink;
const TRACE0 = 10, TRACE1 = 50;

// Điểm có tỉ lệ độ dài cung u∈[0,1] trên đường bao hình chữ nhật bo góc (khớp với điểm bắt đầu/hướng của đường dẫn SVG <rect>: từ cạnh trên (x+rx, y) theo chiều kim đồng hồ)
const rrPoint = (u: number, x: number, y: number, w: number, h: number, r: number): [number, number] => {
  const sx = w - 2 * r, sy = h - 2 * r, arc = (Math.PI * r) / 2;
  const Ltot = 2 * sx + 2 * sy + 4 * arc;
  let s = (((u % 1) + 1) % 1) * Ltot;
  const segs: Array<[number, (k: number) => [number, number]]> = [
    [sx, (k) => [x + r + k * sx, y]],
    [arc, (k) => [x + w - r + r * Math.sin((k * Math.PI) / 2), y + r - r * Math.cos((k * Math.PI) / 2)]],
    [sy, (k) => [x + w, y + r + k * sy]],
    [arc, (k) => [x + w - r + r * Math.cos((k * Math.PI) / 2), y + h - r + r * Math.sin((k * Math.PI) / 2)]],
    [sx, (k) => [x + w - r - k * sx, y + h]],
    [arc, (k) => [x + r - r * Math.sin((k * Math.PI) / 2), y + h - r + r * Math.cos((k * Math.PI) / 2)]],
    [sy, (k) => [x, y + h - r - k * sy]],
    [arc, (k) => [x + r - r * Math.cos((k * Math.PI) / 2), y + r - r * Math.sin((k * Math.PI) / 2)]],
  ];
  for (const [len, f] of segs) {
    if (s <= len) return f(len > 0 ? s / len : 0);
    s -= len;
  }
  return [x + r, y];
};

const BARS = [34, 40, 37, 48, 45, 54, 58, 56, 66, 74, 81, 96];
const MONTHS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']; // cảnh quay A–L (giữ tên biến cũ)

// Gạch chân: nét vẽ tay hơi cong (tọa độ cục bộ, rộng 300)
const UL_PATH = 'M4,14 C70,6 150,18 230,9 S290,10 300,8';

export const DrawSvgTrace: React.FC = () => {
  const frame = useCurrentFrame();

  const p = interpolate(frame, [TRACE0, TRACE1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });

  // Chớp khép lại: 50–52 xung đỉnh, 52–58 hạ xuống (đen thuần + dày lên, không phát sáng)
  const flash = frame < 52 ? ramp(frame, 50, 2, EASE.linear) : 1 - ramp(frame, 52, 6, EASE.out);
  const strokeW = 6 + flash * 5;
  const strokeColor = flash > 0.5 ? '#000000' : INK;

  const traceOp = 1 - ramp(frame, 56, 10, EASE.linear);
  const borderOp = 1 - traceOp;
  const lift = ramp(frame, 50, 22, EASE.out);
  const inkIn = (k: number) => ramp(frame, 52 + k * 3, 12, EASE.out);
  const rise = (k: number): React.CSSProperties => {
    const t = inkIn(k);
    return { opacity: t, transform: `translateY(${((1 - t) * 14).toFixed(2)}px)`, filter: t < 1 ? `blur(${((1 - t) * 6).toFixed(2)}px)` : undefined };
  };

  const penOp = interpolate(p, [0, 0.02, 0.97, 0.995], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const [nx, ny] = rrPoint(p, 0, 0, CW, CH, RX);

  // Dấu cắt: 0–12 mọc ra, khi khép lại bật ra ngoài + mờ đi
  const marksIn = (k: number) => ramp(frame, k * 2, 12, EASE.snappy);
  const marksPop = ramp(frame, 50, 10, EASE.out);
  const marksOp = 1 - ramp(frame, 52, 12, EASE.out);

  // Gạch chân
  const up = interpolate(frame, [74, 92], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const upenOp = interpolate(up, [0, 0.04, 0.92, 0.99], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const push = 1 + 0.009 * ramp(frame, 60, 72, EASE.smooth);

  return (
    <AbsoluteFill style={{ fontFamily: FONT.sans, overflow: 'hidden' }}>
      <Stage look={L} keyLight={{ x: 0.42, y: 0.12 }} fill={{ x: 0.9, y: 0.9 }}>
        {/* chấm giấy vẽ: chấm mực lưới 48px, giữa rõ nét, xung quanh ẩn đi — "bảng vẽ" của giai đoạn vẽ viền, cũng cho frame 1 một lớp nền */}
        <div
          style={{
            position: 'absolute', inset: 0,
            backgroundImage: `radial-gradient(circle, ${alpha(L.ink, 0.24)} 2px, transparent 2.4px)`,
            backgroundSize: '48px 48px', backgroundPosition: '24px 18px',
            WebkitMaskImage: 'radial-gradient(ellipse 62% 66% at 50% 50%, #000 30%, transparent 100%)',
            maskImage: 'radial-gradient(ellipse 62% 66% at 50% 50%, #000 30%, transparent 100%)',
          }}
        />
      </Stage>

      <AbsoluteFill style={{ transform: `scale(${push.toFixed(5)})`, transformOrigin: '960px 540px' }}>
        {/* mặt đáy thẻ: sau khi khép thì lên mực, nhô lên từ sát đất */}
        <div
          style={{
            position: 'absolute', left: CX, top: CY, width: CW, height: CH, borderRadius: RX,
            background: `linear-gradient(180deg, #fffefb 0%, ${L.surface} 100%)`,
            boxShadow: `inset 0 1px 0 #ffffff, ${softShadow(4 + lift * 26, { color: L.shadow, strength: 0.9 })}`,
            opacity: ramp(frame, 50, 10, EASE.out),
          }}
        />

        {/* nội dung thẻ */}
        <div style={{ position: 'absolute', left: CX, top: CY, width: CW, height: CH, padding: '52px 64px 46px', boxSizing: 'border-box' }}>
          {/* dòng eyebrow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, ...rise(0) }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: L.accent }} />
            <div style={{ ...type(26, 600, { mono: true }), letterSpacing: '0.14em', color: L.ink2 }}>LAUNCH FILM · RENDER</div>
            <div style={{ flex: 1 }} />
            <div style={{ ...type(26, 500, { mono: true }), color: L.ink3 }}>v3 · 1080p30</div>
          </div>

          {/* cột trái: tiêu đề lớn hai đoạn + mô tả */}
          <div style={{ position: 'absolute', left: 64, top: 128, width: 560 }}>
            <div style={{ ...type(72, 650), color: L.ink2, ...rise(1) }}>Cuts on the beat</div>
            <div style={{ position: 'relative', display: 'inline-block', marginTop: 2, ...rise(2) }}>
              {/* bốn chữ số rộng hơn "38%" ban đầu: cỡ chữ 212→188 chừa chỗ thở cho biểu đồ cột bên phải */}
              <div style={{ ...type(188, 820), letterSpacing: '-0.055em', color: L.ink, lineHeight: 0.92 }}>100%</div>
              {/* cách dùng thứ hai: dưới từ trọng tâm một nét gạch chân bút dạ đỏ son */}
              {up > 0.001 && (
                <svg width={300} height={24} viewBox="0 0 300 24" style={{ position: 'absolute', left: 6, bottom: -26, width: 'calc(100% - 12px)', overflow: 'visible' }} preserveAspectRatio="none">
                  <path d={UL_PATH} fill="none" stroke={L.accent} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - up} opacity={0.92} />
                  {upenOp > 0 && (
                    <path d={UL_PATH} fill="none" stroke={L.accent} strokeWidth={16} strokeLinecap="round" pathLength={1}
                      strokeDasharray={`${0.06} ${0.94}`} strokeDashoffset={0.06 - up} opacity={upenOp} />
                  )}
                </svg>
              )}
            </div>
            <div style={{ marginTop: 44, ...type(32, 450), lineHeight: 1.35, color: L.ink2, ...rise(3) }}>
              Every cut snaps to the downbeat. Rendered by {BRAND.name}.
            </div>
          </div>

          {/* cột phải: cột năng lượng theo từng cảnh quay (mọc từ đường nền, ba cột cuối đỏ son) */}
          <div style={{ position: 'absolute', left: 680, top: 150, width: 376, height: 300, display: 'flex', alignItems: 'flex-end', gap: 10, opacity: inkIn(3) > 0 ? 1 : 0 }}>
            {BARS.map((v, i) => {
              const g = ramp(frame, 56 + i * 1.5, 14, EASE.snappy);
              const hot = i >= 9;
              return (
                <div key={i} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '100%', height: `${(v * g).toFixed(2)}%`, borderRadius: 8,
                      background: hot ? `linear-gradient(180deg, #f2674f 0%, ${L.accent} 100%)` : alpha(L.ink, 0.1),
                      opacity: hot ? 0.6 + (i - 9) * 0.2 : 1,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 680, top: 462, width: 376, display: 'flex', gap: 10, ...rise(4) }}>
            {MONTHS.map((m, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center', ...type(20, 600, { mono: true }), color: i >= 9 ? L.accent : L.ink3 }}>{m}</div>
            ))}
          </div>
          <div style={{ position: 'absolute', left: 680, top: 128, ...type(22, 600, { mono: true }), letterSpacing: '0.1em', color: L.ink3, ...rise(4) }}>ENERGY · PER SHOT</div>

          {/* dòng ký tên: biểu tượng brand mẫu + chữ thương hiệu (nền sáng dùng bản light) */}
          <div style={{ position: 'absolute', left: 64, right: 64, bottom: 44, display: 'flex', alignItems: 'center', gap: 16, ...rise(5) }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: -26, height: 1, background: L.line }} />
            <BrandMark size={52} tone="light" />
            <div style={{ ...type(28, 700), fontFamily: BRAND.font, letterSpacing: '0.03em', color: L.ink }}>{BRAND.name}</div>
            <div style={{ ...type(28, 450), color: L.ink3 }}>agent · rendered 2m ago</div>
          </div>
        </div>

        {/* viền chân tóc của chính thẻ: trao lại khi viền mờ đi */}
        <div style={{ position: 'absolute', left: CX, top: CY, width: CW, height: CH, borderRadius: RX, border: `1.5px solid ${alpha(L.ink, 0.14)}`, boxSizing: 'border-box', opacity: borderOp }} />

        {/* dấu cắt (đường căn lề in ấn): bên ngoài bốn góc */}
        {marksOp > 0.001 && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: marksOp }}>
            {[[CX, CY, -1, -1], [CX + CW, CY, 1, -1], [CX + CW, CY + CH, 1, 1], [CX, CY + CH, -1, 1]].map(([x, y, sx, sy], k) => {
              const t = marksIn(k);
              const off = 26 + 22 * marksPop;
              const len = 54 * t;
              const ox = x + sx * off, oy = y + sy * off;
              return (
                <g key={k} stroke={L.ink2} strokeWidth={2.5} strokeLinecap="round">
                  <line x1={ox} y1={oy} x2={ox - sx * len} y2={oy} opacity={t} />
                  <line x1={ox} y1={oy} x2={ox} y2={oy - sy * len} opacity={t} />
                  <circle cx={ox} cy={oy} r={3.5} fill={L.accent} stroke="none" opacity={t} />
                </g>
              );
            })}
          </svg>
        )}

        {/* lớp viền mọc: đường chính + đầu bút mảnh dần + mũi bút tròn */}
        {traceOp > 0.001 && (
          <svg width={CW} height={CH} style={{ position: 'absolute', left: CX, top: CY, overflow: 'visible', opacity: traceOp }}>
            <rect x={0} y={0} width={CW} height={CH} rx={RX} fill="none" stroke={strokeColor} strokeWidth={strokeW}
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />
            {penOp > 0 &&
              [
                { len: PEN, w: 6.4 },
                { len: PEN * 0.6, w: 8 },
                { len: PEN * 0.28, w: 9.6 },
              ].map(({ len, w }, k) => (
                <rect key={k} x={0} y={0} width={CW} height={CH} rx={RX} fill="none" stroke={INK} strokeWidth={w} opacity={penOp}
                  pathLength={1} strokeDasharray={`${len} ${1 - len}`} strokeDashoffset={len - p} strokeLinecap="round" />
              ))}
            {penOp > 0 && (
              <g opacity={penOp}>
                <circle cx={nx + 1.5} cy={ny + 4} r={10} fill={alpha(L.shadow, 0.16)} />
                <circle cx={nx} cy={ny} r={7.5} fill={INK} />
                <circle cx={nx - 2.2} cy={ny - 2.4} r={2} fill="rgba(255,255,255,0.4)" />
              </g>
            )}
          </svg>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

