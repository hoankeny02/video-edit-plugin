// bezier-source-converge-merge — Bezier Converge: nhiều nguồn đường cong hội tụ nuốt vào nhau (bản chốt của motion-lab chuyển sang Remotion gốc)
// Bốn nút nguồn bên trái, mỗi nút nối bằng một đường bezier mảnh tới cùng một điểm hội tụ bên phải: đường cong draw-on từ trái sang phải trước,
// nút trượt dọc đường cong của mình về điểm hội tụ và thu nhỏ tăng tốc ba đoạn (như bị hút vào), chấm gói dữ liệu nhỏ màu nhấn liên tục trượt dọc
// đường dẫn, nuốt xong thì đường cong bị xóa ngược từ đầu trái, chỉ còn lại biểu tượng brand mẫu + phụ đề đậm dần từng từ.
// Tọa độ thiết kế 480×270 (DesignStage phóng đều), canvas cố định 440×240 căn giữa.
// Lớp chất cảm (bản chỉnh): nền sáng dịu + hạt nhiễu; nút nguồn đổi thành đĩa sứ trắng đón sáng + biểu tượng nét xám (bốn loại tư liệu: ảnh chụp trang / thẻ cảnh quay / mã / âm thanh);
// đường cong viền gradient xám→mực; gói dữ liệu là chấm đặc màu nhấn có đuôi sao chổi; điểm hội tụ là biểu tượng brand mẫu (bản nền sáng) + gợn sóng tiếp nhận;
// giai đoạn xóa, máy quay dịch ngang đưa huy hiệu vào chính giữa khung hình, bố cục cuối căn giữa rồi dừng.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DesignStage, E, lerp, seg, useT } from '../../_fixtures/Motion';
import { Backdrop, EASE, FONT, softShadow } from '../../_fixtures/Polish';
import { BrandMark } from '../../_fixtures/Brand';

export const BEZIER_SOURCE_CONVERGE_MERGE_DURATION = 168; // 5600ms @30fps

// ---- Hằng số dùng chung của thẻ này (phối màu kiểu Thụy Sĩ tối giản xám nhạt, hài hòa với token fixture Phase 0) ----
const SANS = FONT.sans;
const TXT = '#17181c'; // chữ chính gần đen (tông lạnh)
const DIM = '#c4c6cc'; // chữ giữ chỗ xám nhạt
const LINE = 'rgba(20,22,28,0.09)'; // viền chân tóc
const ACCENT = '#5b63d3'; // màu nhấn duy nhất (khớp với G.accent của fixture)
const ACCENT_HI = '#7d84ea';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const h2r = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// Nội suy màu: mix(p,'#C9C9CE','#111')
const mix = (p: number, a: string, b: string) => {
  const A = h2r(a), B = h2r(b), q = clamp01(p);
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * q)},${Math.round(A[1] + (B[1] - A[1]) * q)},${Math.round(A[2] + (B[2] - A[2]) * q)})`;
};

const XC = 332, YC = 120; // điểm hội tụ

// Bốn nguồn tư liệu (phân lớp thang xám, chỉ để phân biệt bốn nguồn): ảnh chụp trang / thẻ cảnh quay / mã / âm thanh — cùng đổ vào một video
const SRCS = [
  { y: 36, icon: 'shot', c: '#2a2c33' },
  { y: 92, icon: 'card', c: '#4b4e57' },
  { y: 148, icon: 'code', c: '#6d7079' },
  { y: 204, icon: 'wave', c: '#8f929c' },
];

// Biểu tượng nét (khung nhìn 24)
const ICON: Record<string, React.ReactNode> = {
  // Ảnh chụp trang: cửa sổ trình duyệt
  shot: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2.4" />
      <path d="M3.5 9h17" />
      <path d="M6.2 7h.01M8.4 7h.01" />
    </>
  ),
  // Thẻ cảnh quay: một chồng thẻ
  card: (
    <>
      <rect x="6.5" y="7.5" width="12" height="13" rx="2.2" />
      <path d="M9.5 4.5h7.8c1.2 0 2.2 1 2.2 2.2v9.8" />
      <path d="M9.3 12h6.4M9.3 15.5h4" />
    </>
  ),
  // Mã
  code: (
    <>
      <path d="M8.5 7 3.8 12l4.7 5M15.5 7l4.7 5-4.7 5" />
      <path d="M13.2 5.5 10.8 18.5" />
    </>
  ),
  // Âm thanh: sóng âm
  wave: <path d="M4 12h.01M7.4 9.2v5.6M10.6 5.8v12.4M13.8 8.4v7.2M17 10.4v3.2M20 12h.01" />,
};

type Pt = { x: number; y: number };

// Lấy mẫu cubic bezier viết tay: P0=(74,y0) P1=(186,y0) P2=(214,YC) P3=(XC,YC)
const cubic = (y0: number, u: number): Pt => {
  const v = 1 - u;
  return {
    x: v * v * v * 74 + 3 * v * v * u * 186 + 3 * v * u * u * 214 + u * u * u * XC,
    y: v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * YC + u * u * u * YC,
  };
};

// Hình học đường dẫn = đoạn thẳng M -22,y L 74,y (độ dài cố định 96) + cubic ở trên. Tương đương getTotalLength /
// getPointAtLength: với đoạn cubic dựng bảng độ dài cung tích lũy (đường gấp khúc 1600 đoạn, sai số thấp hơn nhiều so với 0.01px),
// tra ngược độ dài cung → tham số u bằng tìm kiếm nhị phân; tính trước hoàn toàn ở cấp module, không phụ thuộc DOM, render xác định.
const SAMPLES = 1600;
const LINE_LEN = 96;
const mkPathGeom = (y0: number) => {
  const cum: number[] = [0];
  let px = 74, py = y0, acc = 0;
  for (let k = 1; k <= SAMPLES; k++) {
    const p = cubic(y0, k / SAMPLES);
    acc += Math.hypot(p.x - px, p.y - py);
    cum.push(acc);
    px = p.x; py = p.y;
  }
  const len = LINE_LEN + acc;
  const pointAt = (s: number): Pt => {
    const sc = Math.max(0, Math.min(len, s));
    if (sc <= LINE_LEN) return { x: -22 + sc, y: y0 };
    const target = sc - LINE_LEN;
    let lo = 0, hi = SAMPLES;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1; else hi = mid;
    }
    const i = Math.max(1, lo);
    const s0 = cum[i - 1], s1 = cum[i];
    const u = (i - 1 + (s1 > s0 ? (target - s0) / (s1 - s0) : 0)) / SAMPLES;
    return cubic(y0, u);
  };
  // Vị trí đứng yên của nút x=74 chính là điểm cuối đoạn thẳng (độ dài cung 96), chuẩn hóa trực tiếp f0 = 96/len —
  // bản quét 40 bước ban đầu chỉ chính xác 1/40, vị trí dừng của bốn nút lệch trái phải 4–16px, không xếp được thành một cột
  const f0 = LINE_LEN / len;
  return { len, pointAt, f0 };
};

const GEOMS = SRCS.map((s) => mkPathGeom(s.y));

// Phụ đề cuối (cú pháp đậm dần từng từ, chỉ dùng hai trạng thái show + inn)
const CAP_WORDS = 'From screenshot to showreel'.split(' ');
const CAP_ST = 0.78 / CAP_WORDS.length;
const CAP_WIN = CAP_ST * 1.5;

// Điểm hội tụ: đĩa sứ trắng + biểu tượng brand mẫu (bản nền sáng)
const BADGE_SIZE = 46; // đường kính đĩa sứ trắng ở điểm hội tụ (= đường kính khởi đầu của gợn sóng tiếp nhận), hơi lớn hơn nút nguồn 44
const MARK_SIZE = 34; // hình thật của biểu tượng trong viewBox 128 chiếm khoảng 81%, 34 → hình thật ≈28, xung quanh chừa đủ không gian an toàn

// Đuôi sao chổi của gói dữ liệu: lấy TAIL điểm mẫu lùi dọc theo đường dẫn, cách nhau TAIL_GAP (tỉ lệ đường dẫn), độ trong suốt và kích thước giảm dần
const TAIL = 9;
const TAIL_GAP = 0.0055;

// Máy quay dịch cuối: lúc xóa đồng thời dịch canvas sang trái SHIFT, để huy hiệu rơi vào chính giữa khung hình (mép trái canvas 20 + XC = 352 → 240)
const SHIFT = 352 - 240;

export const BezierSourceConvergeMerge: React.FC = () => {
  const t = useT();
  const conv = seg(t, 0.34, 0.74, E.inOutCubic);            // // tiến độ hội tụ chính
  const erase = seg(t, 0.78, 0.9, E.outQuad);               // // xóa từ điểm đầu
  const pkCycle = (seg(t, 0.1, 0.74, E.linear) * 2) % 1;    // // vòng lặp gói dữ liệu (t=1 là chu kỳ nguyên)
  const pan = seg(t, 0.76, 0.93, EASE.smooth);              // // dịch căn giữa ở cuối (song song với xóa)

  // Huy hiệu thở: vào cảnh mờ hiện + lúc nuốt xong outBack đẩy lên rồi hạ xuống
  const bp = seg(t, 0.16, 0.26, E.outCubic);
  const badgeScale = lerp(bp, 0.7, 1) * (1 + seg(t, 0.7, 0.78, E.outBack) * 0.12 - seg(t, 0.78, 0.86, E.outQuad) * 0.12);
  // Gợn sóng tiếp nhận: thời điểm nuốt (0.72) một vòng viền mảnh lan ra rồi mờ đi, chỉ phát một lần
  const ripple = seg(t, 0.72, 0.86, EASE.out);
  const capShow = seg(t, 0.84, 0.9, EASE.out);
  const capInn = seg(t, 0.84, 0.95);

  return (
    <AbsoluteFill>
      <Backdrop tone="light" light={{ x: 0.62, y: 0.3 }} accent={ACCENT} grain={0.05} vignette={0.12} />
      <DesignStage bg="transparent">
        {/* trang + canvas cố định 440×240 (căn giữa) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            fontFamily: SANS,
            WebkitFontSmoothing: 'antialiased',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 440,
              height: 240,
              margin: '-120px 0 0 -220px',
              transform: `translateX(${(-pan * SHIFT).toFixed(2)}px)`,
            }}
          >
            {/* bốn đường bezier: dashoffset draw-on chiều xuôi, giai đoạn erase xóa ngược */}
            <svg width={440} height={240} viewBox="0 0 440 240" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              <defs>
                {/* viền chuyển từ xám nhạt sang gần đen: phía nguồn nhẹ, phía hội tụ đậm, đọc ra được "hướng chảy" */}
                <linearGradient id="bscm-stroke" gradientUnits="userSpaceOnUse" x1={-22} y1={0} x2={XC} y2={0}>
                  <stop offset="0" stopColor="#b8bac2" />
                  <stop offset="0.45" stopColor="#7c7f89" />
                  <stop offset="1" stopColor="#2a2c33" />
                </linearGradient>
              </defs>
              {SRCS.map((s, i) => {
                const { len } = GEOMS[i];
                const draw = seg(t, 0.04 + i * 0.045, 0.04 + i * 0.045 + 0.17, E.outQuad);
                const off = erase > 0 ? -erase * len : len * (1 - draw);
                return (
                  <path
                    key={i}
                    d={`M -22,${s.y} L 74,${s.y} C 186,${s.y} 214,${YC} ${XC},${YC}`}
                    fill="none"
                    stroke="url(#bscm-stroke)"
                    strokeWidth={0.9}
                    strokeLinecap="round"
                    strokeDasharray={len}
                    strokeDashoffset={off.toFixed(1)}
                    opacity={(draw * (1 - clamp01((erase - 0.85) / 0.15))).toFixed(3)}
                  />
                );
              })}
            </svg>

            {/* nút nguồn + lớp gói dữ liệu */}
            <div style={{ position: 'absolute', left: 0, top: 0, width: 440, height: 240 }}>
              {SRCS.map((s, i) => {
                const { len, pointAt, f0 } = GEOMS[i];
                // Nút trượt dọc đường dẫn về điểm hội tụ, thu nhỏ ba đoạn (44→15→0, như bị hút vào)
                const tt = conv;
                const frac = f0 + (1 - f0) * tt;
                const pt = pointAt(len * frac);
                const size = tt < 0.75 ? lerp(tt / 0.75, 44, 15) : lerp((tt - 0.75) / 0.25, 15, 0);
                // Vào cảnh: bật ra hơi vượt (≈8%), thêm một nhịp "ngồi xuống" so với outCubic ban đầu
                const appear = seg(t, 0.02 + i * 0.04, 0.02 + i * 0.04 + 0.1, EASE.overshoot);
                const appearOp = seg(t, 0.02 + i * 0.04, 0.02 + i * 0.04 + 0.06, EASE.out);
                // Gói dữ liệu (lệch pha, kích thước không đổi) + đuôi sao chổi
                const ph = (pkCycle + i * 0.13) % 1;
                const pkOn = seg(t, 0.1, 0.16) * (1 - seg(t, 0.7, 0.76));
                const pkOp = pkOn * (1 - Math.abs(ph - 0.5) * 0.6);
                const k = size / 44; // phần tử bên trong nút co giãn đều theo kích thước
                return (
                  <React.Fragment key={i}>
                    {/* đuôi sao chổi: vẽ từ đuôi tới đầu, đầu sáng nhất */}
                    {pkOp > 0.01 &&
                      Array.from({ length: TAIL }, (_, j) => TAIL - j).map((j) => {
                        const pj = ph - j * TAIL_GAP;
                        if (pj < 0) return null;
                        const q = pointAt(len * (f0 + (1 - f0) * pj));
                        const r = 2.6 * (1 - j / (TAIL + 1));
                        return (
                          <div
                            key={`tail${j}`}
                            style={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              width: r * 2,
                              height: r * 2,
                              borderRadius: '50%',
                              background: ACCENT,
                              transform: `translate(${(q.x - r).toFixed(2)}px,${(q.y - r).toFixed(2)}px)`,
                              opacity: (pkOp * 0.38 * (1 - j / (TAIL + 1))).toFixed(3),
                            }}
                          />
                        );
                      })}
                    {pkOp > 0.01 && (() => {
                      const q = pointAt(len * (f0 + (1 - f0) * ph));
                      return (
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: `radial-gradient(circle at 35% 35%, ${ACCENT_HI}, ${ACCENT})`,
                            boxShadow: '0 0 0 1.5px rgba(91,99,211,0.16), 0 1px 3px rgba(91,99,211,0.45)',
                            transform: `translate(${(q.x - 3).toFixed(2)}px,${(q.y - 3).toFixed(2)}px)`,
                            opacity: pkOp.toFixed(3),
                          }}
                        />
                      );
                    })()}
                    {/* nút nguồn: đĩa sứ trắng (gradient đón sáng ở trên + viền chân tóc + highlight trong + hai lớp bóng mềm) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        borderRadius: '50%',
                        background: 'linear-gradient(180deg, #ffffff 0%, #f6f6f4 100%)',
                        border: `0.5px solid ${LINE}`,
                        boxSizing: 'border-box',
                        boxShadow: `inset 0 0.5px 0 rgba(255,255,255,1), ${softShadow(2 + 4 * k, { strength: 0.8 })}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: s.c,
                        willChange: 'transform',
                        width: Math.max(0.1, size),
                        height: Math.max(0.1, size),
                        transform: `translate(${(pt.x - size / 2).toFixed(2)}px,${(pt.y - size / 2).toFixed(2)}px) scale(${appear.toFixed(3)})`,
                        opacity: (appearOp * (tt > 0.92 ? clamp01((1 - tt) / 0.08) : 1)).toFixed(3),
                      }}
                    >
                      <svg
                        width={Math.max(0.1, size * 0.46)}
                        height={Math.max(0.1, size * 0.46)}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {ICON[s.icon]}
                      </svg>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* gợn sóng tiếp nhận: một vòng viền mảnh màu nhấn, từ mép huy hiệu lan ra 2.1 lần rồi mờ đi */}
            <div
              style={{
                position: 'absolute',
                left: XC - BADGE_SIZE / 2,
                top: YC - BADGE_SIZE / 2,
                width: BADGE_SIZE,
                height: BADGE_SIZE,
                borderRadius: '50%',
                border: `0.75px solid ${ACCENT}`,
                boxSizing: 'border-box',
                transform: `scale(${lerp(ripple, 1, 2.1)})`,
                opacity: ripple > 0 && ripple < 1 ? (1 - ripple) * 0.55 : 0,
              }}
            />

            {/* điểm hội tụ: đĩa sứ trắng (cùng chất liệu với nút nguồn, che đầu vào của đường cong và gói dữ liệu) đỡ biểu tượng brand mẫu (bản nền sáng,
                    bản thân biểu tượng không thêm gradient/đổ bóng); vào cảnh và xung tiếp nhận dùng lại scale của huy hiệu cũ */}
            <div
              style={{
                position: 'absolute',
                width: BADGE_SIZE,
                height: BADGE_SIZE,
                left: XC - BADGE_SIZE / 2,
                top: YC - BADGE_SIZE / 2,
                borderRadius: '50%',
                background: 'linear-gradient(180deg, #ffffff 0%, #f6f6f4 100%)',
                border: `0.5px solid ${LINE}`,
                boxSizing: 'border-box',
                boxShadow: `inset 0 0.5px 0 rgba(255,255,255,1), ${softShadow(8, { strength: 1 })}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: bp,
                transform: `scale(${badgeScale})`,
              }}
            >
              <BrandMark size={MARK_SIZE} tone="light" />
            </div>

            {/* phụ đề cuối: đậm dần từng từ (giữ chỗ xám nhạt → gần đen), căn giữa dưới huy hiệu, mờ hiện và nổi lên theo show */}
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'center',
                whiteSpace: 'nowrap',
                left: XC - 120,
                width: 240,
                top: YC + 36,
                opacity: capShow,
                transform: `translateY(${((1 - capShow) * 4).toFixed(2)}px)`,
              }}
            >
              {CAP_WORDS.map((w, i) => {
                const q = clamp01((capInn - i * CAP_ST) / CAP_WIN);
                return (
                  <span
                    key={i}
                    style={{
                      font: `600 13px/1.25 ${SANS}`,
                      color: mix(q, DIM, TXT),
                      letterSpacing: (-0.012 - 0.02 * (1 - q)).toFixed(4) + 'em',
                      marginRight: i === CAP_WORDS.length - 1 ? 0 : 4,
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </DesignStage>
    </AbsoluteFill>
  );
};
